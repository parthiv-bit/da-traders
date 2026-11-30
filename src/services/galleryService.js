import {
  db,
  isFirebaseConfigured,
  collection,
  addDoc,
  getDocs,
  doc,
  updateDoc,
  deleteDoc,
  serverTimestamp,
} from '../firebase/firestore';
import { ref, uploadBytes, getDownloadURL, deleteObject } from 'firebase/storage';
import { storage } from '../firebase/firebase';

const COLLECTION_NAME = 'gallery';
const LOCAL_STORAGE_KEY = 'da_traders_gallery_store';

export const GALLERY_CATEGORIES = [
  'All',
  'Interior Painting',
  'Exterior Painting',
  '3D Wall Art',
  'Wall Murals',
  'The Shop',
];

/**
 * Preview frames shown only when zero photos have been uploaded yet,
 * preserving the horizontal scrollable gallery experience without fake photos.
 */
export const GALLERY_PREVIEW_SLOTS = [
  {
    id: 'slot-1',
    slotNumber: '01',
    title: 'Interior & Home Finishes',
    category: 'Interior Painting',
    caption: 'Living rooms, bedrooms, ceilings & smooth putty finishes crafted by our team.',
    accentFrom: '#821400',
    accentTo: '#BD3218',
  },
  {
    id: 'slot-2',
    slotNumber: '02',
    title: 'Custom 3D Wall Art',
    category: '3D Wall Art',
    caption: 'Textured relief panels, geometric feature walls & sculptural finishes.',
    accentFrom: '#264653',
    accentTo: '#457B63',
  },
  {
    id: 'slot-3',
    slotNumber: '03',
    title: 'Hand-Painted Wall Murals',
    category: 'Wall Murals',
    caption: 'Decorative floral, kids room, cafe & bespoke feature wall artworks.',
    accentFrom: '#BD3218',
    accentTo: '#E05A3E',
  },
  {
    id: 'slot-4',
    slotNumber: '04',
    title: 'Exterior & WeatherShield',
    category: 'Exterior Painting',
    caption: 'Monsoon-ready exterior facades, gates, wood polish & compressor spray jobs.',
    accentFrom: '#457B63',
    accentTo: '#264653',
  },
  {
    id: 'slot-5',
    slotNumber: '05',
    title: 'Inside Our Myloor Shop',
    category: 'The Shop',
    caption: 'Color tinting counter, paint aisles & compressor rental equipment.',
    accentFrom: '#5E0E00',
    accentTo: '#821400',
  },
];

function getLocalGalleryPhotos() {
  try {
    const raw = localStorage.getItem(LOCAL_STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed)) return parsed;
    }
  } catch {
    // Ignore storage read errors
  }
  return [];
}

function saveLocalGalleryPhotos(items) {
  try {
    localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(items));
  } catch {
    // Ignore storage quota errors
  }
}

function normalizeTimestamp(val) {
  if (!val) return 0;
  if (typeof val?.toMillis === 'function') return val.toMillis();
  if (typeof val?.toDate === 'function') return val.toDate().getTime();
  const parsed = new Date(val).getTime();
  return Number.isNaN(parsed) ? 0 : parsed;
}

/**
 * Compress an uploaded image File into a crisp JPEG Blob & Data URL on client.
 * Keeps file sizes small (~80-250 KB) for fast loading and reliable Firestore/Storage saves.
 */
export async function compressImageFile(file, maxDimension = 1280) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('Could not read the selected image file.'));
    reader.onload = () => {
      const img = new Image();
      img.onerror = () => reject(new Error('Selected file is not a valid image.'));
      img.onload = () => {
        let { width, height } = img;
        if (width > maxDimension || height > maxDimension) {
          if (width >= height) {
            height = Math.round((height * maxDimension) / width);
            width = maxDimension;
          } else {
            width = Math.round((width * maxDimension) / height);
            height = maxDimension;
          }
        }

        const canvas = document.createElement('canvas');
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        ctx.drawImage(img, 0, 0, width, height);

        let quality = 0.82;
        let dataUrl = canvas.toDataURL('image/jpeg', quality);
        // Ensure Firestore 1MB document safety limit (~680KB base64 max)
        while (dataUrl.length > 680000 && quality > 0.4) {
          quality -= 0.12;
          dataUrl = canvas.toDataURL('image/jpeg', quality);
        }

        canvas.toBlob(
          (blob) => resolve({ dataUrl, blob }),
          'image/jpeg',
          quality
        );
      };
      img.src = reader.result;
    };
    reader.readAsDataURL(file);
  });
}

async function tryUploadToFirebaseStorage(blob, fileName) {
  if (!isFirebaseConfigured || !storage || !blob) return null;

  const safeName = (fileName || 'photo').replace(/[^a-zA-Z0-9._-]/g, '_');
  const storagePath = `gallery/${Date.now()}_${safeName}.jpg`;
  const storageRef = ref(storage, storagePath);

  const uploadTask = (async () => {
    const snap = await uploadBytes(storageRef, blob, { contentType: 'image/jpeg' });
    const url = await getDownloadURL(snap.ref);
    return { imageUrl: url, storagePath };
  })();

  const timeoutTask = new Promise((_, reject) =>
    setTimeout(() => reject(new Error('Storage upload timeout')), 6000)
  );

  try {
    return await Promise.race([uploadTask, timeoutTask]);
  } catch (err) {
    console.warn('[GalleryService] Storage unavailable, using compressed Firestore payload:', err?.message);
    return null;
  }
}

/**
 * Public & Admin: Fetch uploaded gallery photos from Firestore (or local fallback).
 * Returns an empty array if no photos have been added yet.
 */
export async function getGalleryPhotos() {
  if (isFirebaseConfigured && db) {
    try {
      const snapshot = await getDocs(collection(db, COLLECTION_NAME));
      const photos = snapshot.docs
        .map((d) => {
          const data = d.data();
          const imageUrl = data.imageUrl || data.url || '';
          return {
            id: d.id,
            title: data.title || 'DA Traders Project',
            category: data.category || 'Interior Painting',
            caption: data.caption || data.description || '',
            imageUrl,
            storagePath: data.storagePath || '',
            order: typeof data.order === 'number' ? data.order : null,
            createdAtMs: normalizeTimestamp(data.createdAt),
            createdAt: data.createdAt?.toDate
              ? data.createdAt.toDate().toISOString()
              : data.createdAt || new Date().toISOString(),
          };
        })
        .filter((item) => Boolean(item.imageUrl));

      photos.sort((a, b) => {
        if (a.order !== null && b.order !== null) return a.order - b.order;
        return b.createdAtMs - a.createdAtMs;
      });

      return photos;
    } catch (err) {
      console.warn('[GalleryService] Firestore read fallback:', err);
    }
  }

  return getLocalGalleryPhotos();
}

/**
 * Admin: Add a new photo (supports File upload or Image URL).
 */
export async function addGalleryPhoto({ file, imageUrl, title, category, caption }) {
  let finalImageUrl = (imageUrl || '').trim();
  let storagePath = '';

  if (file) {
    const { dataUrl, blob } = await compressImageFile(file);
    const uploaded = await tryUploadToFirebaseStorage(blob, file.name);
    if (uploaded?.imageUrl) {
      finalImageUrl = uploaded.imageUrl;
      storagePath = uploaded.storagePath;
    } else {
      finalImageUrl = dataUrl;
    }
  }

  if (!finalImageUrl) {
    throw new Error('Please upload an image file or provide an image URL.');
  }

  const payload = {
    title: (title || '').trim() || 'DA Traders Project',
    category: (category || '').trim() || 'Interior Painting',
    caption: (caption || '').trim(),
    imageUrl: finalImageUrl,
    storagePath,
  };

  if (isFirebaseConfigured && db) {
    const docRef = await addDoc(collection(db, COLLECTION_NAME), {
      ...payload,
      createdAt: serverTimestamp(),
    });
    return {
      id: docRef.id,
      ...payload,
      createdAtMs: Date.now(),
      createdAt: new Date().toISOString(),
    };
  }

  const newPhoto = {
    id: `gal-${Date.now()}`,
    ...payload,
    createdAtMs: Date.now(),
    createdAt: new Date().toISOString(),
  };
  const current = getLocalGalleryPhotos();
  saveLocalGalleryPhotos([newPhoto, ...current]);
  return newPhoto;
}

/**
 * Admin: Update an existing gallery photo's metadata or image.
 */
export async function updateGalleryPhoto(id, { file, imageUrl, title, category, caption }) {
  const updates = {
    title: (title || '').trim() || 'DA Traders Project',
    category: (category || '').trim() || 'Interior Painting',
    caption: (caption || '').trim(),
  };

  if (file) {
    const { dataUrl, blob } = await compressImageFile(file);
    const uploaded = await tryUploadToFirebaseStorage(blob, file.name);
    if (uploaded?.imageUrl) {
      updates.imageUrl = uploaded.imageUrl;
      updates.storagePath = uploaded.storagePath;
    } else {
      updates.imageUrl = dataUrl;
      updates.storagePath = '';
    }
  } else if (imageUrl && imageUrl.trim()) {
    updates.imageUrl = imageUrl.trim();
  }

  if (isFirebaseConfigured && db) {
    await updateDoc(doc(db, COLLECTION_NAME, id), {
      ...updates,
      updatedAt: serverTimestamp(),
    });
    return updates;
  }

  const current = getLocalGalleryPhotos();
  const next = current.map((p) => (p.id === id ? { ...p, ...updates } : p));
  saveLocalGalleryPhotos(next);
  return updates;
}

/**
 * Admin: Delete a gallery photo (removes Firestore doc and best-effort Storage object).
 */
export async function deleteGalleryPhoto(photo) {
  const id = typeof photo === 'string' ? photo : photo?.id;
  const storagePath = typeof photo === 'object' ? photo?.storagePath : '';

  if (isFirebaseConfigured && db) {
    await deleteDoc(doc(db, COLLECTION_NAME, id));
    if (storage && storagePath) {
      try {
        await deleteObject(ref(storage, storagePath));
      } catch (err) {
        console.warn('[GalleryService] Storage cleanup note:', err?.message);
      }
    }
    return true;
  }

  const current = getLocalGalleryPhotos();
  saveLocalGalleryPhotos(current.filter((p) => p.id !== id));
  return true;
}

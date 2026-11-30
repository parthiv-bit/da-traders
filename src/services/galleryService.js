import {
  db,
  isFirebaseConfigured,
  collection,
  getDocs,
} from '../firebase/firestore';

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

function normalizeTimestamp(val) {
  if (!val) return 0;
  if (typeof val?.toMillis === 'function') return val.toMillis();
  if (typeof val?.toDate === 'function') return val.toDate().getTime();
  const parsed = new Date(val).getTime();
  return Number.isNaN(parsed) ? 0 : parsed;
}

/**
 * Public: Fetch uploaded gallery photos from Firestore (or local fallback).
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
            category: data.category || 'All',
            caption: data.caption || data.description || '',
            imageUrl,
            order: typeof data.order === 'number' ? data.order : null,
            createdAtMs: normalizeTimestamp(data.createdAt),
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

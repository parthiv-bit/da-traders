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

const COLLECTION_NAME = 'products';
const LOCAL_STORAGE_KEY = 'da_traders_products_store';

export const INITIAL_SERVICES = [
  {
    id: 'srv-1',
    name: 'Experienced Painters',
    subtitle: 'Skilled professionals for residential and commercial painting',
    category: 'Painting Service',
    badge: 'Experienced Team',
    iconName: 'Users',
    description:
      'Our vetted, insured painters deliver flawless finishes with meticulous prep, crisp lines, and zero mess. Whether it is a single room refresh, an entire home interior, or high-traffic commercial spaces.',
    highlights: [
      'Residential interiors & exterior facades',
      'Commercial offices, retail & restaurants',
      'Surface preparation, plaster patching & priming',
      'Clean, timely execution with 100% satisfaction guarantee',
    ],
    active: true,
    order: 1,
  },
  {
    id: 'srv-2',
    name: 'Equipment Rental',
    subtitle: 'Compressor machines and other painting equipment for rent',
    category: 'Rentals',
    badge: 'Commercial Grade Tools',
    iconName: 'Wrench',
    description:
      'Get access to top-tier industrial painting machinery without the heavy capital investment. Available on flexible daily, weekly, or full-project rental schedules with complete setup guidance.',
    highlights: [
      'High-pressure air compressor machines',
      'Airless spray systems for fast, uniform coats',
      'Professional extension poles, rollers & spray guns',
      'Fully serviced, tested and sanitized between rentals',
    ],
    active: true,
    order: 2,
  },
  {
    id: 'srv-3',
    name: 'Wall Painting Artists',
    subtitle: 'Creative artists for decorative wall paintings and murals',
    category: 'Artistic Decor',
    badge: 'Artisanal Murals',
    iconName: 'Palette',
    description:
      'Transform plain blank drywall into one-of-a-kind bespoke art pieces. Our resident muralists and decorative painters craft custom artistic murals, botanical accents, faux textures, and branded feature backdrops.',
    highlights: [
      'Custom hand-painted murals & bespoke themes',
      'Decorative geometric, floral & abstract accents',
      'Kids rooms, cafes, boutique studios & lounge walls',
      'Collaborative sketch & concept review before painting',
    ],
    active: true,
    order: 3,
  },
  {
    id: 'srv-4',
    name: '3D Wall Art',
    subtitle: 'Unique three-dimensional wall designs to transform spaces',
    category: 'Artistic Decor',
    badge: 'Modern Architecture',
    iconName: 'Box',
    description:
      'Elevate your interior architecture with sculptural depth, shadow play, and modern tactile textures. Our 3D relief designs and dimensional paneling bring luxury and visual drama to any focal wall.',
    highlights: [
      'Sculptural geometric & organic relief patterns',
      'Acoustic & architectural textured panels',
      'Custom plaster & wood dimensional feature walls',
      'Seamless integration with accent down-lighting',
    ],
    active: true,
    order: 4,
  },
  {
    id: 'srv-5',
    name: 'Delivery Service',
    subtitle: 'Convenient delivery of paint products and accessories',
    category: 'Logistics',
    badge: 'Fast & Reliable',
    iconName: 'Truck',
    description:
      'Skip the heavy lifting. Order your curated paints, primers, rollers, brushes, and protective tapes directly to your doorstep or active construction job site with fast, careful delivery.',
    highlights: [
      'Careful handling of liquid paint tins & drums',
      'Scheduled doorstep delivery for homes & sites',
      'All accessories, tapes & drop sheets included',
      'Real-time dispatch updates via SMS or WhatsApp',
    ],
    active: true,
    order: 5,
  },
];

function getLocalProducts() {
  try {
    const raw = localStorage.getItem(LOCAL_STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed) && parsed.length > 0) return parsed;
    }
  } catch {}
  return INITIAL_SERVICES;
}

function saveLocalProducts(items) {
  try {
    localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(items));
  } catch {}
}

function normalizeServiceItem(item) {
  const defaultMatch = INITIAL_SERVICES.find(
    (s) => s.id === item.id || s.name?.toLowerCase() === item.name?.toLowerCase()
  );
  return {
    ...defaultMatch,
    ...item,
    highlights: Array.isArray(item.highlights)
      ? item.highlights
      : defaultMatch?.highlights || [],
    subtitle: item.subtitle ?? defaultMatch?.subtitle ?? item.category ?? '',
    badge: item.badge ?? defaultMatch?.badge ?? item.category ?? 'DA Traders Service',
    iconName: item.iconName ?? defaultMatch?.iconName ?? 'Paintbrush',
    active: item.active !== false,
  };
}

export async function getProductsAndServices() {
  if (isFirebaseConfigured && db) {
    try {
      const snapshot = await getDocs(collection(db, COLLECTION_NAME));
      if (!snapshot.empty) {
        const items = snapshot.docs.map((d) => normalizeServiceItem({ id: d.id, ...d.data() }));
        items.sort((a, b) => (a.order ?? 999) - (b.order ?? 999));
        return items;
      }
    } catch (err) {
      console.warn('[ProductService] Fallback to local:', err);
    }
  }
  return getLocalProducts().map(normalizeServiceItem);
}

export async function addProductOrService(data) {
  if (!data.name || !data.name.trim()) throw new Error('Service/Product name is required');

  const item = {
    name: data.name.trim(),
    subtitle: data.subtitle ? data.subtitle.trim() : '',
    category: data.category ? data.category.trim() : 'Painting Service',
    badge: data.badge ? data.badge.trim() : (data.category ? data.category.trim() : 'Featured'),
    iconName: data.iconName || 'Paintbrush',
    description: data.description ? data.description.trim() : '',
    highlights: Array.isArray(data.highlights) ? data.highlights.filter(Boolean) : [],
    active: data.active !== false,
    order: typeof data.order === 'number' ? data.order : Date.now(),
  };

  if (isFirebaseConfigured && db) {
    const docRef = await addDoc(collection(db, COLLECTION_NAME), {
      ...item,
      createdAt: serverTimestamp(),
    });
    return normalizeServiceItem({ id: docRef.id, ...item });
  }

  const current = getLocalProducts();
  const newItem = normalizeServiceItem({ id: `prod-${Date.now()}`, ...item });
  saveLocalProducts([...current, newItem]);
  return newItem;
}

export async function updateProductOrService(id, data) {
  const payload = {
    ...data,
    highlights: Array.isArray(data.highlights) ? data.highlights.filter(Boolean) : [],
  };

  if (isFirebaseConfigured && db) {
    const docRef = doc(db, COLLECTION_NAME, id);
    try {
      await updateDoc(docRef, { ...payload, updatedAt: serverTimestamp() });
      return true;
    } catch {
      // If editing an initial seed item not yet materialized in Firestore, create it
      await addDoc(collection(db, COLLECTION_NAME), {
        ...payload,
        createdAt: serverTimestamp(),
      });
      return true;
    }
  }

  const current = getLocalProducts();
  const updated = current.map((p) => (p.id === id ? { ...p, ...payload } : p));
  saveLocalProducts(updated);
  return true;
}

export async function deleteProductOrService(id) {
  if (isFirebaseConfigured && db) {
    const docRef = doc(db, COLLECTION_NAME, id);
    await deleteDoc(docRef);
    return true;
  }

  const current = getLocalProducts();
  saveLocalProducts(current.filter((p) => p.id !== id));
  return true;
}

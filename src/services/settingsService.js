import {
  db,
  isFirebaseConfigured,
  doc,
  getDoc,
  setDoc,
  serverTimestamp,
} from '../firebase/firestore';

const SETTINGS_DOC_ID = 'business_info';
const LOCAL_STORAGE_KEY = 'da_traders_business_settings';

export const DEFAULT_GOOGLE_MAPS_EMBED =
  'https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d986.5!2d77.1588683!3d8.4705695!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x3b05b2f28bc6c995%3A0x53f7779fb6b2dd3c!2sD.A%20TRADERS!5e0!3m2!1sen!2sin!4v1700000000000!5m2!1sen!2sin';

export const DEFAULT_BUSINESS_SETTINGS = {
  // Brand & Hero
  shopName: 'DA Traders',
  tagline: 'Bringing life to every space',
  heroBadge: 'Independent Paint Atelier & Tinting Studio',
  heroHeadlineLine1: 'Where Service Meets',
  heroHeadlineAccent: 'Perfection.',
  heroDescription:
    'Welcome to DA Traders. From quality paints and expert painters to creative wall art and professional equipment rentals, we bring everything you need to transform your space under one roof.',
  statusBadge: 'Open Mon–Sat',
  shortLocationLine1: 'Emmanual Cottage',
  shortLocationLine2: 'Myloor, Mannamkonum P.O.',
  inStoreExperience:
    'Walk-in color matching, free take-home swatches, and direct booking for skilled painters.',

  // About Us Section
  aboutHeading: 'What Defines Us',
  aboutSubtitle:
    'We started with a straightforward vision: to bring human warmth, comprehensive services, and true architectural craftsmanship back to the paint and wall design industry.',
  aboutStoryTitle: 'More than a shop — a community workshop for color lovers.',
  aboutQuote:
    'Our commitment is to make every painting project easier, more creative, and more reliable.',

  // Services Section Header
  servicesBadge: 'Comprehensive Painting Solutions',
  servicesHeading: 'Our Services',
  servicesSubtitle:
    'From quality paints and expert painters to creative wall art and professional equipment rentals, DA Traders brings everything you need to transform your space under one roof.',

  // Gallery Section Header
  galleryBadge: 'Our Work & Studio Showcase',
  galleryHeading: 'Project & Shop Gallery',
  gallerySubtitle:
    'Browse photos from our completed interior finishes, 3D wall art, decorative murals, and our Myloor paint workshop. Scroll left or right to explore.',

  // Contact, Hours & Google Maps
  address: 'Emmanual Cottage, Myloor, Mannamkonum P.O.',
  mapLabel: 'D.A TRADERS · Myloor, Mannamkonum',
  primaryPhone: '+91 94976 22571',
  secondaryPhone: '+91 91884 52571',
  whatsappNumber: '+91 94976 22571',
  email: 'donaemmanual347@gmail.com',
  workingHoursWeekday: 'Mon – Sat: 7:30 AM – 9:00 PM',
  workingHoursShort: '7:30 AM – 9:00 PM',
  workingHoursSunday: 'Sunday: On Request / Appointment',
  googleMapsShareUrl: 'https://maps.app.goo.gl/1AdDGHf688oLM3cHA',
  googleMapsEmbedUrl: DEFAULT_GOOGLE_MAPS_EMBED,

  // Footer & Announcement
  footerDescription:
    'Your one-stop destination for quality paints, experienced painters, compressor equipment rental, creative wall murals, and 3D wall art.',
  announcement: '',
};

/**
 * Normalizes any Google Maps input (full <iframe src="..."> snippet, embed URL,
 * Google Maps @lat,lng link, coordinates "8.47, 77.15", or place query) into an embeddable URL.
 */
export function resolveMapEmbedUrl(rawInput) {
  const input = (rawInput || '').trim();
  if (!input) return DEFAULT_GOOGLE_MAPS_EMBED;

  // 1. Extract src="..." if admin pasted a full <iframe ...> HTML snippet
  const iframeSrcMatch = input.match(/src=["']([^"']+)["']/i);
  if (iframeSrcMatch?.[1]) {
    return iframeSrcMatch[1].trim();
  }

  // 2. Direct embed URL
  if (input.includes('/maps/embed') || input.includes('output=embed')) {
    return input;
  }

  // 3. Coordinates like "8.4705695, 77.1588683"
  const coordOnlyMatch = input.match(/^(-?\d+\.\d+)\s*,\s*(-?\d+\.\d+)$/);
  if (coordOnlyMatch) {
    return `https://maps.google.com/maps?q=${coordOnlyMatch[1]},${coordOnlyMatch[2]}&z=17&output=embed`;
  }

  // 4. Full Google Maps place/url containing @lat,lng
  const atCoordMatch = input.match(/@(-?\d+\.\d+),(-?\d+\.\d+)/);
  if (atCoordMatch) {
    return `https://maps.google.com/maps?q=${atCoordMatch[1]},${atCoordMatch[2]}&z=17&output=embed`;
  }

  // 5. Fallback plain query / address (unless it's a shortened maps.app.goo.gl URL)
  if (!/^https?:\/\//i.test(input)) {
    return `https://maps.google.com/maps?q=${encodeURIComponent(input)}&z=16&output=embed`;
  }

  return DEFAULT_GOOGLE_MAPS_EMBED;
}

export function cleanPhoneDigits(phoneStr) {
  return (phoneStr || '').replace(/[^0-9]/g, '');
}

function getLocalSettings() {
  try {
    const raw = localStorage.getItem(LOCAL_STORAGE_KEY);
    if (raw) return { ...DEFAULT_BUSINESS_SETTINGS, ...JSON.parse(raw) };
  } catch {}
  return DEFAULT_BUSINESS_SETTINGS;
}

function saveLocalSettings(settings) {
  try {
    localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(settings));
  } catch {}
}

export async function getBusinessSettings() {
  if (isFirebaseConfigured && db) {
    try {
      const snap = await getDoc(doc(db, 'settings', SETTINGS_DOC_ID));
      if (snap.exists()) {
        return { ...DEFAULT_BUSINESS_SETTINGS, ...snap.data() };
      }
    } catch (err) {
      console.warn('[SettingsService] Fallback to local settings:', err);
    }
  }
  return getLocalSettings();
}

export async function updateBusinessSettings(data) {
  const sanitized = { ...data };
  if (sanitized.googleMapsEmbedUrl) {
    sanitized.googleMapsEmbedUrl = resolveMapEmbedUrl(sanitized.googleMapsEmbedUrl);
  }

  saveLocalSettings(sanitized);

  if (isFirebaseConfigured && db) {
    const ref = doc(db, 'settings', SETTINGS_DOC_ID);
    await setDoc(ref, { ...sanitized, updatedAt: serverTimestamp() }, { merge: true });
    return true;
  }

  return true;
}

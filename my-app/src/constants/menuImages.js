// QuickBite POS Menu Item Images & Mapping
// Automatically associates menu items with images in POSTerminalMenuPics/

// Static imports for guaranteed bundling across all environments & Vercel
import classicBurgerComboImg from '../POSTerminalMenuPics/Classic Burger Combo.jpg';
import coldBrewIcedCoffeeImg from '../POSTerminalMenuPics/Cold Brew Iced Coffee.jpg';
import coleslawOnionRingsImg from '../POSTerminalMenuPics/Coleslaw & Onion Rings.jpg';
import crispyChickenComboImg from '../POSTerminalMenuPics/Crispy Chicken Combo.jpg';
import crispyFrenchFriesImg from '../POSTerminalMenuPics/Crispy French Fries (L).jpg';
import doubleBaconMealImg from '../POSTerminalMenuPics/Double Bacon Meal.jpg';
import houseBlendLemonTeaImg from '../POSTerminalMenuPics/House Blend Lemon Tea.jpg';
import icedColaSupremeImg from '../POSTerminalMenuPics/Iced Cola Supreme (L).jpg';
import waffleCutPotatoesImg from '../POSTerminalMenuPics/Waffle Cut Potatoes.jpg';

// Vite dynamic glob import to automatically detect any additional images
const globImages = import.meta.glob(
  '../POSTerminalMenuPics/*.{jpg,jpeg,png,webp,svg,JPG,JPEG,PNG,WEBP,SVG}',
  { eager: true, import: 'default' }
);

/**
 * Clean SVG placeholder in QuickBite high-contrast brand styling (blue/black/white)
 * Used as fallback for items without images or when image loading fails.
 */
export const FALLBACK_IMAGE = 'data:image/svg+xml;utf8,' + encodeURIComponent(`
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 300" width="100%" height="100%">
  <rect width="400" height="300" fill="#f8fafc"/>
  <rect x="8" y="8" width="384" height="284" fill="none" stroke="#cbd5e1" stroke-width="2" stroke-dasharray="6 6"/>
  <!-- Modern Food Cloche Icon -->
  <g transform="translate(200, 125)">
    <path d="M -42 12 A 42 42 0 0 1 42 12 Z" fill="#94a3b8"/>
    <circle cx="0" cy="-35" r="7" fill="#64748b"/>
    <rect x="-52" y="15" width="104" height="6" rx="3" fill="#2563eb"/>
  </g>
  <!-- QuickBite Brand Text -->
  <text x="200" y="190" text-anchor="middle" font-family="-apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif" font-size="14" font-weight="800" fill="#2563eb" letter-spacing="2">QUICKBITE</text>
  <text x="200" y="214" text-anchor="middle" font-family="-apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif" font-size="11" font-weight="700" fill="#94a3b8" letter-spacing="1">NO IMAGE AVAILABLE</text>
</svg>
`.trim());

/**
 * Canonical dictionary mapping standard menu item names to resolved image assets
 */
export const MENU_IMAGES = {
  'Classic Burger Combo': classicBurgerComboImg,
  'Double Bacon Meal': doubleBaconMealImg,
  'Crispy Chicken Combo': crispyChickenComboImg,
  'Crispy French Fries (L)': crispyFrenchFriesImg,
  'Waffle Cut Potatoes': waffleCutPotatoesImg,
  'Coleslaw & Onion Rings': coleslawOnionRingsImg,
  'Iced Cola Supreme (L)': icedColaSupremeImg,
  'House Blend Lemon Tea': houseBlendLemonTeaImg,
  'Cold Brew Iced Coffee': coldBrewIcedCoffeeImg,
};

// Merge any extra dynamic glob images found in POSTerminalMenuPics
if (globImages && typeof globImages === 'object') {
  for (const [pathKey, asset] of Object.entries(globImages)) {
    const fileName = pathKey.split('/').pop().replace(/\.[^/.]+$/, '');
    if (asset && !MENU_IMAGES[fileName]) {
      MENU_IMAGES[fileName] = asset;
    }
  }
}

/**
 * Normalizes strings by:
 * - Converting to lowercase
 * - Stripping file extensions
 * - Replacing & with 'and'
 * - Removing non-alphanumeric characters (spaces, hyphens, parentheses, etc.)
 */
export function normalizeMenuKey(str) {
  if (!str || typeof str !== 'string') return '';
  return str
    .toLowerCase()
    .trim()
    .replace(/\.[a-z0-9]+$/i, '')
    .replace(/&/g, 'and')
    .replace(/[^a-z0-9]/g, '');
}

/**
 * Normalizes menu strings while stripping size indicators like (L), (R), (M), (Large), etc.
 */
export function normalizeWithoutSize(str) {
  if (!str || typeof str !== 'string') return '';
  return str
    .replace(/\s*\([^)]*\)/g, '')
    .toLowerCase()
    .trim()
    .replace(/\.[a-z0-9]+$/i, '')
    .replace(/&/g, 'and')
    .replace(/[^a-z0-9]/g, '');
}

// Build index lookup table supporting variations in casing, punctuation, and sizes
const normalizedImageIndex = {};

function registerIndex(key, assetUrl) {
  if (!key || !assetUrl) return;
  
  // 1. Full normalized key (e.g. 'crispyfrenchfriesl', 'coleslawandonionrings')
  const normKey = normalizeMenuKey(key);
  if (normKey) normalizedImageIndex[normKey] = assetUrl;

  // 2. Normalized key without parenthetical sizes (e.g. 'crispyfrenchfries')
  const noSizeKey = normalizeWithoutSize(key);
  if (noSizeKey) normalizedImageIndex[noSizeKey] = assetUrl;

  // 3. Raw alphanumeric stripped (e.g. 'coleslawonionrings' without & -> and)
  const rawAlpha = key
    .toLowerCase()
    .trim()
    .replace(/\.[a-z0-9]+$/i, '')
    .replace(/[^a-z0-9]/g, '');
  if (rawAlpha) normalizedImageIndex[rawAlpha] = assetUrl;

  // 4. Exact lowercase trimmed
  const lowerTrim = key.toLowerCase().trim().replace(/\.[a-z0-9]+$/i, '');
  if (lowerTrim) normalizedImageIndex[lowerTrim] = assetUrl;
}

// Populate the index from MENU_IMAGES
for (const [name, asset] of Object.entries(MENU_IMAGES)) {
  registerIndex(name, asset);
}

/**
 * Resolves the menu item image asset URL.
 * Handles objects ({ name: '...' }) or string names.
 * Falls back to FALLBACK_IMAGE for unknown items.
 *
 * @param {Object|string} item - The meal object or meal name string
 * @returns {string} Image asset URL or fallback SVG
 */
export function getMenuItemImage(item) {
  if (!item) return FALLBACK_IMAGE;

  // Direct image property on item if already set
  if (typeof item === 'object') {
    if (typeof item.image === 'string' && item.image.trim()) {
      return item.image;
    }
    if (typeof item.imageUrl === 'string' && item.imageUrl.trim()) {
      return item.imageUrl;
    }
  }

  // Determine candidate search keys
  const candidates = [];
  if (typeof item === 'string') {
    candidates.push(item);
  } else if (typeof item === 'object') {
    if (item.name) candidates.push(item.name);
    if (item.mealName) candidates.push(item.mealName);
    if (item.title) candidates.push(item.title);
    if (item.code) candidates.push(item.code);
  }

  for (const candidate of candidates) {
    if (!candidate || typeof candidate !== 'string') continue;

    // Check direct normalized key
    const k1 = normalizeMenuKey(candidate);
    if (normalizedImageIndex[k1]) return normalizedImageIndex[k1];

    // Check without size suffix
    const k2 = normalizeWithoutSize(candidate);
    if (normalizedImageIndex[k2]) return normalizedImageIndex[k2];

    // Check raw alphanumeric
    const k3 = candidate
      .toLowerCase()
      .trim()
      .replace(/\.[a-z0-9]+$/i, '')
      .replace(/[^a-z0-9]/g, '');
    if (normalizedImageIndex[k3]) return normalizedImageIndex[k3];

    // Check exact lowercase
    const k4 = candidate.toLowerCase().trim().replace(/\.[a-z0-9]+$/i, '');
    if (normalizedImageIndex[k4]) return normalizedImageIndex[k4];
  }

  return FALLBACK_IMAGE;
}

export default getMenuItemImage;

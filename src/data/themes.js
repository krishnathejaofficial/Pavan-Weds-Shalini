import { WEDDING_CONFIG } from './weddingConfig';

/**
 * 6 Luxury Royal Hindu Wedding Color Themes.
 * Each theme pairs a deep regal background palette with 24k Champagne Gold & Pearl Ivory,
 * and rotates automatically every time the website is opened.
 */
export const WEDDING_THEMES = [
  {
    // Traditional Telugu wedding palette: kumkum red, turmeric gold & temple maroon.
    // Listed first so every guest's first visit opens in it.
    id: 'pasupu',
    name: 'Pasupu Kumkuma',
    hexTheme: '#1F0405',
    vars: {
      '--t-outer': '31 4 5',
      '--t-deep': '44 6 7',
      '--t-surface': '62 9 9',
      '--t-card': '72 11 10',
      '--t-elevated': '122 22 14',
      '--t-accent': '158 72 10',
      '--t-glow': '196 112 18',
    },
    assets: 'maroon',
  },
  {
    id: 'sapphire',
    name: 'Royal Midnight Sapphire',
    hexTheme: '#040B1A',
    vars: {
      '--t-outer': '4 11 26',
      '--t-deep': '5 14 32',
      '--t-surface': '7 20 43',
      '--t-card': '8 21 48',
      '--t-elevated': '15 36 77',
      '--t-accent': '27 61 122',
      '--t-glow': '28 65 130',
    },
    assets: 'blue',
  },
  {
    id: 'burgundy',
    name: 'Sabyasachi Imperial Maroon',
    hexTheme: '#1A040A',
    vars: {
      '--t-outer': '26 4 10',
      '--t-deep': '36 6 15',
      '--t-surface': '52 10 22',
      '--t-card': '62 12 26',
      '--t-elevated': '94 19 37',
      '--t-accent': '128 28 52',
      '--t-glow': '145 36 62',
    },
    assets: 'maroon',
  },
  {
    id: 'emerald',
    name: 'Banarasi Emerald Peacock',
    hexTheme: '#031510',
    vars: {
      '--t-outer': '3 21 16',
      '--t-deep': '5 28 22',
      '--t-surface': '8 40 31',
      '--t-card': '10 47 36',
      '--t-elevated': '16 70 54',
      '--t-accent': '24 98 76',
      '--t-glow': '28 110 85',
    },
    assets: 'blue',
  },
  {
    id: 'plum',
    name: 'Kanjeevaram Royal Plum',
    hexTheme: '#16051C',
    vars: {
      '--t-outer': '22 5 28',
      '--t-deep': '32 8 40',
      '--t-surface': '45 12 56',
      '--t-card': '54 15 68',
      '--t-elevated': '78 24 98',
      '--t-accent': '108 35 134',
      '--t-glow': '120 42 148',
    },
    assets: 'maroon',
  },
  {
    id: 'bronze',
    name: 'Sacred Temple Bronze',
    hexTheme: '#140B06',
    vars: {
      '--t-outer': '20 11 6',
      '--t-deep': '30 16 8',
      '--t-surface': '42 23 12',
      '--t-card': '52 28 15',
      '--t-elevated': '76 42 22',
      '--t-accent': '106 60 32',
      '--t-glow': '124 72 38',
    },
    assets: 'maroon',
  },
];

export function pickNextWeddingTheme() {
  const locked = WEDDING_CONFIG.lockTheme && WEDDING_THEMES.find((th) => th.id === WEDDING_CONFIG.lockTheme);
  if (locked) return locked;
  let nextIdx = 0;
  try {
    const stored = localStorage.getItem('wed_theme_idx');
    const prev = stored === null ? NaN : Number(stored);
    // First visit (nothing stored) opens in theme 0; later visits rotate
    if (Number.isInteger(prev) && prev >= 0 && prev < WEDDING_THEMES.length) {
      nextIdx = (prev + 1) % WEDDING_THEMES.length;
    }
    localStorage.setItem('wed_theme_idx', String(nextIdx));
  } catch {}
  return WEDDING_THEMES[nextIdx];
}

const ART_VARIANTS = {
  blue: {
    royalCrest: '/images/royal-crest-blue.webp',
    sacredMandala: '/images/sacred-mandala-blue.webp',
    kalashBlessings: '/images/kalash-blessings-blue.webp',
    closingVelvet: '/images/closing-velvet-blue.webp',
    templeShrine: '/images/temple-toran-blue.webp',
  },
  maroon: {
    royalCrest: '/images/royal-crest.webp',
    sacredMandala: '/images/sacred-mandala.webp',
    kalashBlessings: '/images/kalash-blessings.webp',
    closingVelvet: '/images/closing-velvet.webp',
    templeShrine: '/images/temple-toran.webp',
  },
};

/** Swap velvet-backed artwork to the variant that matches the theme's colour. Call before first render. */
export function applyThemeArtwork(theme) {
  const v = ART_VARIANTS[theme?.assets];
  if (v) Object.assign(WEDDING_CONFIG.images, v);
}

export function applyThemeToDocument(theme) {
  if (!theme) return;
  const root = document.documentElement;
  Object.entries(theme.vars).forEach(([k, v]) => {
    root.style.setProperty(k, v);
  });
  const meta = document.querySelector('meta[name="theme-color"]');
  if (meta) meta.setAttribute('content', theme.hexTheme);
}

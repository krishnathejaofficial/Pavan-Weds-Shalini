/**
 * 5 Luxury Royal Hindu Wedding Color Themes.
 * Each theme pairs a deep regal background palette with 24k Champagne Gold & Pearl Ivory,
 * and rotates automatically every time the website is opened.
 */
export const WEDDING_THEMES = [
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
  let nextIdx = 0;
  try {
    const prev = Number(localStorage.getItem('wed_theme_idx'));
    if (Number.isInteger(prev) && prev >= 0 && prev < WEDDING_THEMES.length) {
      nextIdx = (prev + 1) % WEDDING_THEMES.length;
    }
    localStorage.setItem('wed_theme_idx', String(nextIdx));
  } catch {}
  return WEDDING_THEMES[nextIdx];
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

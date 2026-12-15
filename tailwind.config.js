/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        theme: {
          outer: 'rgb(var(--t-outer) / <alpha-value>)',
          deep: 'rgb(var(--t-deep) / <alpha-value>)',
          surface: 'rgb(var(--t-surface) / <alpha-value>)',
          card: 'rgb(var(--t-card) / <alpha-value>)',
          elevated: 'rgb(var(--t-elevated) / <alpha-value>)',
          accent: 'rgb(var(--t-accent) / <alpha-value>)',
          glow: 'rgb(var(--t-glow) / <alpha-value>)',
        },
        gold: {
          DEFAULT: '#D4AF5A',
          light: '#F7E7B7',
          champagne: '#EBD399',
          deep: '#9A7424',
        },
        ivory: {
          DEFAULT: '#FBF7EE',
          warm: '#F4EAD7',
        },
      },
      fontFamily: {
        serif: [
          '"Cormorant Garamond"',
          '"Noto Serif Telugu"',
          '"Noto Serif Tamil"',
          '"Noto Serif Devanagari"',
          'serif',
        ],
        sans: [
          '"Plus Jakarta Sans"',
          '"Noto Sans Telugu"',
          '"Noto Sans Tamil"',
          '"Noto Sans Devanagari"',
          'system-ui',
          'sans-serif',
        ],
      },
    },
  },
  plugins: [],
};

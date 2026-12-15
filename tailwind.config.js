/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        royal: {
          DEFAULT: '#0B1C3D',
          deep: '#061124',
          outer: '#040B1A',
          card: '#0F244D',
          light: '#17346B',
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

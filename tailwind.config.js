/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        wine: {
          DEFAULT: '#5E1325',
          deep: '#2B0610',
          dark: '#3F0C19',
          mid: '#7A1B32',
          soft: '#9D344E'
        },
        gold: {
          DEFAULT: '#D4AF5A',
          light: '#F7E7B7',
          champagne: '#EBD399',
          deep: '#9A7424'
        },
        ivory: {
          DEFAULT: '#FBF5EC',
          warm: '#F4E8D5',
          blush: '#F7E1DF'
        },
        ink: '#3C1D24'
      },
      fontFamily: {
        serif: [
          '"Cormorant Garamond"',
          '"Playfair Display"',
          '"Noto Serif Telugu"',
          '"Noto Serif Tamil"',
          '"Noto Serif Devanagari"',
          'serif'
        ],
        sans: [
          '"Plus Jakarta Sans"',
          '"Montserrat"',
          '"Noto Sans Telugu"',
          '"Noto Sans Tamil"',
          '"Noto Sans Devanagari"',
          'system-ui',
          'sans-serif'
        ]
      }
    }
  },
  plugins: []
};

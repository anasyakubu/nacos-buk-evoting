/** @type {import('tailwindcss').Config} */
// Design system: "Ballot & Ink"
//  - green    : NACOS green, sampled from the association logo
//  - charcoal : green-tinted graphite for text and hairlines
//  - paper    : the cool off-white of a printed ballot
//  - ink      : indelible thumbprint-ink violet — the single accent
//  - gold     : kept as an amber *warning* tone only (provisional results, abstentions)
export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        green: {
          50: '#ecf7ef',
          100: '#d3eedb',
          200: '#a6dcb6',
          300: '#6fc388',
          400: '#3ea85f',
          500: '#1f9a45',
          600: '#118a3b', // primary (logo green)
          700: '#0c6e2f',
          800: '#0b5626',
          900: '#0b4220',
          950: '#062a15', // forest panels
        },
        charcoal: {
          50: '#f4f6f3',
          100: '#e7ebe5',
          200: '#d3dbd1',
          300: '#b2bdb0',
          400: '#879486',
          500: '#667365',
          600: '#4f5b4f',
          700: '#3d473e',
          800: '#2a332c',
          900: '#18211b',
          950: '#0d140f',
        },
        paper: {
          DEFAULT: '#f3f5f0',
          deep: '#e9ede5',
        },
        ink: {
          50: '#f2effb',
          100: '#e2dbf6',
          200: '#c5b8ed',
          300: '#a08ee0',
          400: '#7c64cf',
          500: '#5f45bb',
          600: '#4b329f', // thumbprint ink
          700: '#3d2983',
          800: '#2f2066',
          900: '#21174a',
        },
        gold: {
          50: '#fdf8eb',
          100: '#f9ecc8',
          200: '#f2d88f',
          300: '#e9c055',
          400: '#dfa82e',
          500: '#c98d1a',
          600: '#a86f13',
          700: '#855414',
          800: '#6c4416',
          900: '#5b3916',
        },
      },
      fontFamily: {
        sans: ['Archivo', 'system-ui', 'sans-serif'],
        display: ['Archivo', 'system-ui', 'sans-serif'],
      },
      boxShadow: {
        card: '0 1px 0 0 rgba(13, 20, 15, 0.04)',
        elevated: '0 18px 40px -18px rgba(6, 42, 21, 0.35), 0 2px 6px -2px rgba(6, 42, 21, 0.12)',
        paper: '0 30px 60px -25px rgba(6, 42, 21, 0.45), 0 8px 18px -8px rgba(6, 42, 21, 0.2)',
      },
      keyframes: {
        'fade-in': { from: { opacity: '0' }, to: { opacity: '1' } },
        'slide-up': {
          from: { opacity: '0', transform: 'translateY(10px)' },
          to: { opacity: '1', transform: 'translateY(0)' },
        },
        shimmer: { '100%': { transform: 'translateX(100%)' } },
      },
      animation: {
        'fade-in': 'fade-in 0.2s ease-out',
        'slide-up': 'slide-up 0.3s cubic-bezier(.2,.7,.2,1)',
      },
    },
  },
  plugins: [],
};

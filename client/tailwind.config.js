/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        // Deep institutional green — the NACOS identity color.
        green: {
          50: '#eef7f0',
          100: '#d5ebd9',
          200: '#a9d6b3',
          300: '#77bd86',
          400: '#489f5c',
          500: '#2f8043',
          600: '#1f6a33', // primary
          700: '#155528',
          800: '#124524',
          900: '#0e3a1f',
          950: '#062112',
        },
        // Charcoal for text + admin surfaces.
        charcoal: {
          50: '#f5f6f6',
          100: '#e6e8e8',
          200: '#cfd3d3',
          300: '#adb3b3',
          400: '#848c8c',
          500: '#697070',
          600: '#5a6060',
          700: '#4c5151',
          800: '#3f4343',
          900: '#2b2e2e',
          950: '#1a1c1c',
        },
        // Subtle gold accent — used sparingly for emphasis + winner marks.
        gold: {
          50: '#fbf8ef',
          100: '#f4ecd0',
          200: '#e8d79e',
          300: '#dcbf6b',
          400: '#d2a844',
          500: '#c08f2d', // accent
          600: '#a67424',
          700: '#85581f',
          800: '#6f4820',
          900: '#5e3d1f',
        },
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', 'sans-serif'],
        display: ['Poppins', 'Inter', 'system-ui', 'sans-serif'],
      },
      boxShadow: {
        card: '0 1px 2px 0 rgba(16, 24, 40, 0.06), 0 1px 3px 0 rgba(16, 24, 40, 0.10)',
        elevated: '0 4px 6px -1px rgba(16, 24, 40, 0.08), 0 2px 4px -2px rgba(16, 24, 40, 0.06)',
      },
      keyframes: {
        'fade-in': { from: { opacity: '0' }, to: { opacity: '1' } },
        'slide-up': {
          from: { opacity: '0', transform: 'translateY(8px)' },
          to: { opacity: '1', transform: 'translateY(0)' },
        },
        shimmer: {
          '100%': { transform: 'translateX(100%)' },
        },
      },
      animation: {
        'fade-in': 'fade-in 0.2s ease-out',
        'slide-up': 'slide-up 0.25s ease-out',
      },
    },
  },
  plugins: [],
};

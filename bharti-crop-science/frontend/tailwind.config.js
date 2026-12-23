/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        forest: {
          50: '#f0fdf4',
          100: '#dcfce7',
          200: '#bbf7d0',
          600: '#166534',
          700: '#15803d',
          800: '#14532d',
          900: '#052e16',
        },
      },
    },
  },
  plugins: [],
};

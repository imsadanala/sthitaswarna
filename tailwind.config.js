/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        gold: {
          50: '#fdf6ec',
          100: '#f7e8d3',
          200: '#e1b382',
          300: '#db9f63',
          400: '#c89666',
          500: '#2d545e',
          600: '#2d545e',
          700: '#12343b',
          800: '#12343b',
          900: '#12343b',
        },
        sandtan: '#e1b382',
        sandshadow: '#c89666',
        nightblue: '#2d545e',
        nightshadow: '#12343b',
      },
      boxShadow: {
        soft: '0 8px 30px rgba(18, 52, 59, 0.12)',
      },
    },
  },
  plugins: [],
};
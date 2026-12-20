/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      fontFamily: {
        sans: ['Inter', 'system-ui', '-apple-system', 'sans-serif'],
      },
      colors: {
        pw: {
          blue: '#1E6BFF',
          blueHover: '#1554D1',
          navy: '#0F1B2D',
          navyLight: '#17253B',
          bg: '#F4F7FC',
        }
      }
    },
  },
  plugins: [],
};

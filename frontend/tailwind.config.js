/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ["./src/**/*.{js,jsx,ts,tsx}"],
  theme: {
    extend: {
      colors: {
        primary: { DEFAULT: '#2D6A4F', hover: '#1B4332', light: '#D8F3DC' },
        secondary: { DEFAULT: '#E07A5F' },
        surface: { DEFAULT: '#FFFFFF', glass: 'rgba(255,255,255,0.7)' },
        background: '#F9F8F4',
        success: '#40916C',
        warning: '#F4A261',
        danger: '#E63946',
        border: '#E2E8F0',
      },
      fontFamily: {
        heading: ['Outfit', 'sans-serif'],
        body: ['Manrope', 'sans-serif'],
      },
    },
  },
  plugins: [],
}

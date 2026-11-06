/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        sikkim: {
          maroon: '#6b1426',
          darkmaroon: '#450a16',
          gold: '#d4af37',
          amber: '#f59e0b',
          stone: '#1c1917',
          cream: '#fdfbf7',
          accent: '#b91c1c'
        }
      },
      fontFamily: {
        serif: ['Cinzel', 'Georgia', 'serif'],
        sans: ['Plus Jakarta Sans', 'Inter', 'sans-serif'],
      }
    },
  },
  plugins: [],
}

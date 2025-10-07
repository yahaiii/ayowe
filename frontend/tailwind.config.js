/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    "./src/**/*.{js,jsx,ts,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        'ayewo-blue': '#2c5aa0',
        'ayewo-green': '#22c55e',
        'ayewo-orange': '#f97316',
        'nigeria-green': '#008751',
        'nigeria-white': '#ffffff',
      },
      fontFamily: {
        'sans': ['Inter', 'system-ui', 'sans-serif'],
      }
    },
  },
  plugins: [],
}
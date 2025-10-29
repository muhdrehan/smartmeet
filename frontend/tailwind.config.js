/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      fontFamily: {
        sans: ['Inter', 'ui-sans-serif', 'system-ui'],
      },
      colors: {
        brand: {
          light: "#E0EAFF",
          DEFAULT: "#4F46E5",
          dark: "#3730A3",
        },
      },
    },
  },
  plugins: [],
}

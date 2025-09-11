/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    "./index.html",
    "./src/**/*.{js,jsx,ts,tsx}", // make sure this matches your file structure
  ],
  darkMode: "class", // ✅ enable class-based dark mode
  theme: {
    extend: {},
  },
  plugins: [],
};

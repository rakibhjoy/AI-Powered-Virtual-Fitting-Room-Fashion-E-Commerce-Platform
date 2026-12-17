/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,ts,jsx,tsx}"],
  theme: {
    extend: {
      fontFamily: {
        sans: ["Inter", "system-ui", "-apple-system", "sans-serif"],
        serif: ["Cormorant Garamond", "Georgia", "serif"],
      },
      colors: {
        obsidian: "#0A0A0A",
        alabaster: "#FAF9F7",
        stonewarm: "#E8E5E0",
      },
    },
  },
  plugins: [],
};


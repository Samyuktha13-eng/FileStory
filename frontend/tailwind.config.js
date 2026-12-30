/** @type {import('tailwindcss').Config} */
export default {
  darkMode: "class",
  content: ["./index.html", "./src/**/*.{js,ts,jsx,tsx}"],
  theme: {
    extend: {
      colors: {
        ink: "#101820",
        canvas: "#f5f7f8",
        accent: "#0d8b75",
      },
    },
  },
  plugins: [],
};


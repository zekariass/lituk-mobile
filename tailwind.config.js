/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    "./App.{js,jsx,ts,tsx}",
    "./src/**/*.{js,jsx,ts,tsx}",
  ],
  presets: [require("nativewind/preset")],
  darkMode: "class",
  theme: {
    extend: {
      colors: {
        brand: {
          primary: "#3ECFA0",
          "primary-light": "#6EDBB8",
          "primary-dark": "#2BA87E",
          secondary: "#E53E3E",
          accent: "#38BDF8",
        },
        surface: {
          light: "#F8FAFC",
          dark: "#1E293B",
        },
        "surface-elevated": {
          light: "#F1F5F9",
          dark: "#334155",
        },
      },
      fontSize: {
        xs: "var(--text-xs, 12px)",
        sm: "var(--text-sm, 14px)",
        base: "var(--text-base, 16px)",
        lg: "var(--text-lg, 18px)",
        xl: "var(--text-xl, 20px)",
        "2xl": "var(--text-2xl, 24px)",
        "3xl": "var(--text-3xl, 30px)",
        "4xl": "var(--text-4xl, 36px)",
      },
      borderRadius: {
        "2xl": "16px",
        "3xl": "20px",
      },
    },
  },
  plugins: [],
};

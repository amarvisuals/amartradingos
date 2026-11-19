/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        terminal: {
          bg: "#0B0E14",
          surface: "#111722",
          card: "#161F30",
          hover: "#1D2A40",
          border: "#23334D",
          borderSubtle: "#1B273A",
          muted: "#8E9EB5",
          primary: "#F8FAFC",
          emerald: "#10B981",
          rose: "#F43F5E",
          amber: "#F59E0B",
          blue: "#38BDF8",
          purple: "#A855F7",
        },
      },
      fontFamily: {
        mono: ["JetBrains Mono", "Fira Code", "Courier New", "monospace"],
        sans: ["Inter", "-apple-system", "BlinkMacSystemFont", "Segoe UI", "Roboto", "sans-serif"],
      },
    },
  },
  plugins: [],
};


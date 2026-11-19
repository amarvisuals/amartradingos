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
          bg: "#080B1E",
          surface: "#0D1338",
          card: "#121A47",
          cardActive: "#18225C",
          hover: "#1B2562",
          border: "rgba(99, 102, 241, 0.16)",
          borderSubtle: "rgba(255, 255, 255, 0.07)",
          muted: "#8894B7",
          primary: "#F8FAFC",
          emerald: "#00E676",
          rose: "#FF007A",
          amber: "#FFB800",
          yellow: "#FFB800",
          blue: "#00D2FF",
          cyan: "#00D2FF",
          purple: "#8B5CF6",
          indigo: "#6366F1",
          pink: "#EC4899",
          green: "#00E676",
          red: "#FF007A",
        },
      },
      fontFamily: {
        mono: ["JetBrains Mono", "Fira Code", "Courier New", "monospace"],
        sans: ["Inter", "-apple-system", "BlinkMacSystemFont", "Segoe UI", "Roboto", "sans-serif"],
      },
      boxShadow: {
        "glow-cyan": "0 0 25px -5px rgba(0, 210, 255, 0.35)",
        "glow-purple": "0 0 25px -5px rgba(139, 92, 246, 0.35)",
        "glow-pink": "0 0 25px -5px rgba(236, 72, 153, 0.35)",
        "glow-emerald": "0 0 25px -5px rgba(0, 230, 118, 0.35)",
        "card-ambient": "0 12px 35px -8px rgba(5, 8, 26, 0.75)",
        "console-bezel": "inset 0 1px 1px rgba(255, 255, 255, 0.12), 0 20px 50px rgba(0, 0, 0, 0.6)",
      },
      borderRadius: {
        "2xl": "1rem",
        "3xl": "1.5rem",
        "4xl": "2rem",
      },
    },
  },
  plugins: [],
};

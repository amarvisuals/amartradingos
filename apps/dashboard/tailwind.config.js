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
        os: {
          bg: "#0B0D12",
          surface: "#151B24",
          elevated: "#1C2532",
          border: "#293343",
          borderSubtle: "#1B273A",
          text: "#F3F6FB",
          text2: "#94A0B2",
          blue: "#4F8CFF",
          green: "#36D399",
          red: "#FF647C",
          amber: "#FFB454",
          purple: "#A78BFA",
          cyan: "#4DD6E8",
        },
        terminal: {
          bg: "#0B0D12",
          surface: "#151B24",
          card: "#1C2532",
          hover: "#222D3D",
          border: "#293343",
          borderSubtle: "#1F2837",
          muted: "#94A0B2",
          primary: "#F3F6FB",
          green: "#36D399",
          emerald: "#36D399",
          red: "#FF647C",
          rose: "#FF647C",
          amber: "#FFB454",
          yellow: "#FFB454",
          blue: "#4F8CFF",
          purple: "#A78BFA",
          cyan: "#4DD6E8",
        },
      },
      fontFamily: {
        mono: ["JetBrains Mono", "Fira Code", "Courier New", "monospace"],
        sans: ["Inter", "Segoe UI", "-apple-system", "BlinkMacSystemFont", "sans-serif"],
      },
    },
  },
  plugins: [],
};



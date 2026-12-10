import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
    "./components/**/*.{js,ts,jsx,tsx,mdx}",
    "./data/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        obsidian: "#09090B",
        charcoal: "#141417",
        burnished: "#F97316",
        champagne: "#EAB308",
        gold: "#D4AF37",
        silver: "#E2E8F0",
        muted: "#94A3B8",
        crimson: "#E11D48",
      },
    },
  },
  plugins: [],
};

export default config;

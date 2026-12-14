import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        charcoal: {
          DEFAULT: "#0F0F10",
          elevated: "#161517",
          subtle: "#1C1A1D",
        },
        gold: {
          DEFAULT: "#F2C15A",
          hover: "#F7D07A",
          muted: "#C49A42",
        },
        burgundy: {
          DEFAULT: "#3B0D18",
          deep: "#290810",
          border: "#631A2B",
          hover: "#4A1120",
        },
        magenta: {
          DEFAULT: "#E11D63",
          soft: "#FF3B81",
          deep: "#9E1245",
        },
        cream: {
          DEFAULT: "#DDD2B4",
          muted: "#B5AA8E",
        },
      },
      fontFamily: {
        serif: ["var(--font-playfair)", "Georgia", "serif"],
        sans: ["var(--font-sans)", "system-ui", "sans-serif"],
      },
      boxShadow: {
        "magenta-glow": "0 0 24px -6px rgba(225, 29, 99, 0.45)",
        "gold-subtle": "0 0 28px -10px rgba(242, 193, 90, 0.35)",
      },
    },
  },
  plugins: [],
};

export default config;

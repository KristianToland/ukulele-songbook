import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./components/**/*.{js,ts,jsx,tsx,mdx}",
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      fontFamily: {
        heading: ["var(--font-heading)", "Georgia", "serif"],
        body: ["var(--font-body)", "system-ui", "sans-serif"],
      },
      colors: {
        background: "var(--background)",
        foreground: "var(--foreground)",
        // Coral accent (from ukulele body - the star of the show)
        coral: {
          50: "#FEF5F4",
          100: "#FDE8E6",
          200: "#FACFC9",
          300: "#F5ADA3",
          400: "#E8887C",
          500: "#D96A5B",
          600: "#C24E3D",
          700: "#9E3D2F",
        },
        // Warm dark mode colors
        warmGray: {
          600: "#4A433D",
          700: "#3D3632",
          800: "#2A2523",
          900: "#1F1B19",
          950: "#151210",
        },
        // Status colors - muted earth tones
        ochre: {
          100: "#FDF6E3",
          500: "#B8860B",
          700: "#8B6914",
          900: "#5C4609",
        },
        sage: {
          100: "#E8F0EA",
          500: "#4A7C59",
          700: "#3A6247",
          900: "#2A4835",
        },
        mauve: {
          100: "#E6F2F2",
          500: "#3D8B8B",
          700: "#2D6B6B",
          900: "#1D4545",
        },
        stone: {
          100: "#EDEDEF",
          500: "#787880",
          700: "#5A5A62",
          900: "#3D3D44",
        },
      },
    },
  },
  plugins: [],
};
export default config;

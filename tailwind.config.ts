import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./app/**/*.{ts,tsx}",
    "./components/**/*.{ts,tsx}",
    "./lib/**/*.{ts,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        brand: {
          teal: {
            DEFAULT: "#123F3D",
            dark: "#0B2E2C",
            light: "#1E5C58",
          },
          gold: {
            DEFAULT: "#EFB025",
            dark: "#D69A1D",
            light: "#F6CB5C",
          },
          cream: "#EAF2ED",
          ink: "#14201D",
        },
      },
      fontFamily: {
        display: ["var(--font-fraunces)", "serif"],
        sans: ["var(--font-inter)", "sans-serif"],
      },
      borderRadius: {
        xl: "0.875rem",
        "2xl": "1.25rem",
      },
      boxShadow: {
        card: "0 12px 32px -12px rgba(11, 46, 44, 0.18)",
      },
    },
  },
  plugins: [],
};

export default config;

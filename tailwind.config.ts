// =============================================================
// tailwind.config.ts
// =============================================================

import type { Config } from "tailwindcss";

export default {
  content: [
    "./index.html",
    "./src/**/*.{ts,tsx}",
  ],
  theme: {
    extend: {
      fontFamily: {
        sans: ["IBM Plex Sans", "system-ui", "-apple-system", "sans-serif"],
        mono: ["IBM Plex Mono", "JetBrains Mono", "Fira Code", "monospace"],
      },
      colors: {
        // Brand accent — can be customised per client
        brand: {
          50:  "#eff6ff",
          500: "#3b82f6",
          600: "#2563eb",
          900: "#1e3a8a",
        },
      },
      animation: {
        "fade-in-up": "fadeInUp 0.3s ease both",
      },
      keyframes: {
        fadeInUp: {
          from: { opacity: "0", transform: "translateY(8px)" },
          to:   { opacity: "1", transform: "translateY(0)" },
        },
      },
      screens: {
        // 1080p optimised breakpoints
        "2xl": "1440px",
        "3xl": "1920px",
      },
    },
  },
  plugins: [],
} satisfies Config;

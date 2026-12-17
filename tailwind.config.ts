import type { Config } from "tailwindcss";

/**
 * PRCUISA Electric — Tailwind tokens.
 * Every colour points at RGB channels in styles/tokens.css, so the palette lives in one place
 * and /opacity modifiers keep working.
 */
const config: Config = {
  content: ["./app/**/*.{ts,tsx}", "./components/**/*.{ts,tsx}", "./config/**/*.{ts,tsx}", "./lib/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        prcuisa: "rgb(var(--rgb-prcuisa) / <alpha-value>)",
        teal: "rgb(var(--rgb-prcuisa) / <alpha-value>)",
        charcoal: "rgb(var(--rgb-charcoal) / <alpha-value>)",
        electric: "rgb(var(--rgb-electric) / <alpha-value>)",
        violet: "rgb(var(--rgb-violet) / <alpha-value>)",
        lime: "rgb(var(--rgb-lime) / <alpha-value>)",
        coral: "rgb(var(--rgb-coral) / <alpha-value>)",
        ink: {
          DEFAULT: "rgb(var(--rgb-bg-dark) / <alpha-value>)",
          surface: "rgb(var(--rgb-surface-dark) / <alpha-value>)",
          raised: "rgb(var(--rgb-surface-raised) / <alpha-value>)",
        },
        card: "rgb(var(--rgb-card) / <alpha-value>)",
        paper: {
          DEFAULT: "rgb(var(--rgb-bg-light) / <alpha-value>)",
          surface: "rgb(var(--rgb-surface-light) / <alpha-value>)",
        },
      },
      fontFamily: {
        sans: ["var(--font-sans)"],
        display: ["var(--font-display)"],
        mono: ["var(--font-mono)"],
      },
      maxWidth: { frame: "90rem" },
      transitionTimingFunction: { out: "cubic-bezier(0.22, 1, 0.36, 1)", "in-out-expo": "cubic-bezier(0.65, 0, 0.35, 1)" },
    },
  },
  plugins: [],
};
export default config;

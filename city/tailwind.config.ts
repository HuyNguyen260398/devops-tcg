import type { Config } from "tailwindcss";

// Every colour resolves to a custom property declared in globals.css, so a
// theme is a block of token values, never a change to markup. The values are
// opaque strings, so Tailwind opacity modifiers (text-ink/60) do not work on
// them.
export default {
  content: ["./src/**/*.{js,ts,jsx,tsx,mdx}"],
  theme: {
    extend: {
      colors: {
        paper: "var(--paper)",
        "paper-raised": "var(--paper-raised)",
        ink: "var(--ink)",
        "ink-soft": "var(--ink-soft)",
        outline: "var(--outline)",
        grid: "var(--grid)",
        shadow: "var(--shadow)",
        accent: "var(--accent)",
        "accent-ink": "var(--accent-ink)",
        "district-relay": "var(--district-relay)",
        "district-medina": "var(--district-medina)",
        "district-castle": "var(--district-castle)",
        "district-quay": "var(--district-quay)",
        "district-harbour": "var(--district-harbour)",
        "district-village": "var(--district-village)",
        "district-alpine": "var(--district-alpine)",
        "district-aqueduct": "var(--district-aqueduct)",
        "district-haveli": "var(--district-haveli)",
        "district-world": "var(--district-world)",
        "district-railway": "var(--district-railway)",
        "district-joseon": "var(--district-joseon)",
        "district-watch": "var(--district-watch)",
        "district-cornerstone": "var(--district-cornerstone)",
        "district-crossroads": "var(--district-crossroads)",
      },
      fontFamily: {
        mono: "var(--font-mono)",
      },
      borderWidth: {
        chunky: "var(--outline-width)",
      },
      boxShadow: {
        sticker: "var(--sticker-shadow)",
      },
    },
  },
  plugins: [],
} satisfies Config;

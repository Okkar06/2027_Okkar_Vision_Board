/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      fontFamily: { sans: ["Figtree", "ui-sans-serif", "system-ui"] },
      // Values live in src/index.css so both themes share one set of names.
      colors: Object.fromEntries(
        [
          "paper",
          "paper-raised",
          "line",
          "ink",
          "ink-soft",
          "highlight",
          "highlight-deep",
          "lavender",
          "lavender-soft",
          "lavender-ink",
          "sage",
          "sage-soft",
          "sage-ink",
          "gold",
          "alert",
        ].map((name) => [name, `var(--${name})`]),
      ),
    },
  },
  plugins: [],
};

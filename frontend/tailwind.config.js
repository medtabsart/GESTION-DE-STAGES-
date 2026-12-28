const token = (name) => `rgb(var(--${name}) / <alpha-value>)`
const shades = (name) =>
  Object.fromEntries([50, 100, 200, 300, 400, 500, 600, 700, 800, 900].map((k) => [k, token(`${name}-${k}`)]))

/** @type {import('tailwindcss').Config} */
export default {
  darkMode: 'class',
  content: ["./index.html", "./src/**/*.{js,ts,jsx,tsx}"],
  theme: {
    extend: {
      // Les valeurs des deux thèmes (clair et sombre) sont dans src/index.css
      colors: {
        primary: shades('primary'),
        slate: shades('slate'),
        surface: token('surface'),
        ink: token('ink'),
        charcoal: token('charcoal'),
        accent: { DEFAULT: token('accent'), dark: token('accent-dark') },
      },
      fontFamily: { sans: ['Poppins', 'ui-sans-serif', 'system-ui', 'sans-serif'] },
      boxShadow: {
        card: 'var(--card-shadow)',
        glow: '0 0 18px rgba(43,157,255,0.55)',
      },
    },
  },
  plugins: [],
}

/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,ts,jsx,tsx}"],
  theme: {
    extend: {
      // Toute la charte est définie ici : thème sombre « circuit »
      colors: {
        primary: {
          50: '#0f2248', 100: '#132b5e', 200: '#1c3f86', 300: '#3f7fe0', 400: '#4db2ff',
          500: '#2b9dff', 600: '#1667e0', 700: '#7cc4ff', 800: '#bfe0ff', 900: '#e3f2ff',
        },
        // gris inversés : 50 = fond de page, 900 = texte le plus clair
        slate: {
          50: '#050b1a', 100: '#101e3d', 200: '#1c3058', 300: '#2d4677', 400: '#6b83ab',
          500: '#8ea4c8', 600: '#a9bcdb', 700: '#c4d3ec', 800: '#dce7f8', 900: '#eef4ff',
        },
        surface: '#0a1530',
        ink: '#eaf3ff',
        charcoal: '#020611',
        accent: { DEFAULT: '#22d3ee', dark: '#67e8f9' },
      },
      fontFamily: { sans: ['Poppins', 'ui-sans-serif', 'system-ui', 'sans-serif'] },
      boxShadow: {
        card: '0 0 0 1px rgba(43,157,255,0.06), 0 10px 30px rgba(0,0,0,0.45)',
        glow: '0 0 18px rgba(43,157,255,0.55)',
      },
    },
  },
  plugins: [],
}

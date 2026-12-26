/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,ts,jsx,tsx}"],
  theme: {
    extend: {
      // Toute la charte est définie ici
      colors: {
        primary: {
          50: '#ecfafa', 100: '#d0f1f2', 200: '#a3e3e4', 300: '#66cdcf', 400: '#2ab8ba',
          500: '#00a3a6', 600: '#007c80', 700: '#00666a', 800: '#06525a', 900: '#0a434b',
        },
        ink: '#152f5f',
        charcoal: '#343434',
        accent: { DEFAULT: '#e58e26', dark: '#a35c00' },
      },
      fontFamily: { sans: ['Poppins', 'ui-sans-serif', 'system-ui', 'sans-serif'] },
      boxShadow: { card: '0 4px 16px rgba(21,47,95,0.08)' },
    },
  },
  plugins: [],
}

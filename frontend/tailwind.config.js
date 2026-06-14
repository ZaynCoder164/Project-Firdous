/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    './app/**/*.{js,jsx}',
    './components/**/*.{js,jsx}',
  ],
  theme: {
    extend: {
      fontFamily: {
        // Script/cursive — the hero hotel name (Great Vibes, mimics Casa Angelina signature)
        'script': ['var(--font-script)', 'cursive'],
        // Serif for section headings — Playfair Display
        'display': ['var(--font-playfair)', 'Georgia', 'serif'],
        // Elegant body serif — Cormorant Garamond for quotes
        'cormorant': ['var(--font-cormorant)', 'Georgia', 'serif'],
        // Clean sans-serif for nav, labels, UI text
        'sans-hotel': ['var(--font-montserrat)', 'system-ui', 'sans-serif'],
      },
      colors: {
        // Light palette (homepage)
        cream: {
          DEFAULT: '#F5F0E8',
          '2': '#EDE8DF',
          '3': '#E5DFD4',
          dark: '#D4CCC0',
        },
        charcoal: {
          DEFAULT: '#2B2B2B',
          light: '#4A4A4A',
          muted: '#7A7A7A',
        },
        gold: '#C9A027',
        'gold-light': '#E8C547',
        'gold-dark': '#9C7A1C',
        // Casa Angelina colour names (ported to Hotel Firdous warm palette)
        alyssum: '#F7F4EF',   // warm near-white — page backgrounds
        argilla: '#7A5C3E',   // warm clay/brown — large heading text
        marrone: '#1C1C1C',   // very dark brown — footer/clocks bg
        tortora: '#3A2E24',   // dove-gray-brown — body text
      },
      animation: {
        'hero-pan': 'heroPan 20s ease-in-out infinite',
        'fade-up':  'fadeUp 0.8s ease forwards',
      },
      keyframes: {
        heroPan: {
          '0%, 100%': { transform: 'scale(1.04) translateX(0)' },
          '50%':      { transform: 'scale(1.08) translateX(-1%)' },
        },
        fadeUp: {
          from: { opacity: '0', transform: 'translateY(32px)' },
          to:   { opacity: '1', transform: 'translateY(0)' },
        },
      },
    },
  },
  plugins: [],
};

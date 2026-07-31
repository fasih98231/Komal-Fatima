/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        palette: {
          bg: '#121212',
          surface: '#2D2831',
          lavender: '#E3CAF4',
          rose: '#CC3366',
          slate: '#69727D',
          charcoal: '#0B0B0B',
          electric: '#1A7EFB',
          pink: '#FF00F9',
          text: '#FAFAFA',
        },
        navy: {
          50: '#f5f4f6',
          100: '#e5e1e9',
          200: '#cfc8d6',
          300: '#ae9eb9',
          400: '#897298',
          500: '#695179',
          600: '#543f61',
          700: '#44324f',
          800: '#2D2831', // maps to palette.surface
          900: '#1C1820', // darker surface
          950: '#121212', // maps to palette.bg
        },
        gold: {
          50: '#fefdf6',
          100: '#fcfbe3',
          200: '#f8f4ba',
          300: '#f2e882',
          400: '#ebd34b',
          500: '#E3CAF4', // maps to palette.lavender to keep theme intact
          600: '#ccb1dc',
          700: '#b092bf',
          800: '#8f739d',
          900: '#6e567a',
          950: '#46324f',
        }
      },
    },
  },
  plugins: [],
};

/** @type {import('tailwindcss').Config} */
export default {
  // Archivos donde Tailwind busca las clases que usamos
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        marino: {
          DEFAULT: '#1B1F4B', // color principal
          claro: '#2E3470',
        },
        dorado: {
          DEFAULT: '#C9A227', // color de acento
          claro: '#E3C766',
        },
        arena: '#F7F5F0', // fondo de las pantallas
      },
      fontFamily: {
        titulo: ['Jost', 'sans-serif'],
        cuerpo: ['Inter', 'sans-serif'],
      },
    },
  },
  plugins: [],
};
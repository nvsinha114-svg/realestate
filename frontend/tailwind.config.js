/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        // Deep Dark Navy Base
        navy: {
          950: '#07111F', // Deepest dark navy background
          900: '#0D1B2A', // Dark surface background
          850: '#112236', // Card surface
          800: '#1B2E4B', // Elevated card surface
          700: '#273E63', // Border color
        },
        // Accents
        cyan: {
          400: '#38BDF8', // Primary Cyan Accent
          500: '#0EA5E9',
        },
        indigo: {
          500: '#6366F1', // Secondary Indigo Accent
        },
        purple: {
          500: '#8B5CF6', // AI Purple Accent
        },
        primary: {
          50: '#F0F9FF',
          100: '#E0F2FE',
          200: '#BAE6FD',
          300: '#7DD3FC',
          400: '#38BDF8',
          500: '#0EA5E9',
          600: '#0284C7',
          700: '#0369A1',
          800: '#075985',
          900: '#0C4A6E',
        }
      },
      fontFamily: {
        sans: ['Plus Jakarta Sans', 'Inter', 'sans-serif'],
      },
      boxShadow: {
        'soft': '0 8px 30px rgba(0, 0, 0, 0.4)',
        'soft-lg': '0 20px 40px rgba(0, 0, 0, 0.5)',
        'glow-cyan': '0 0 25px rgba(56, 189, 248, 0.25)',
        'glow-purple': '0 0 25px rgba(139, 92, 246, 0.25)',
      }
    },
  },
  plugins: [],
}

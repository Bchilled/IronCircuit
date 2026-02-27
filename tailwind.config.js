/** @type {import('tailwindcss').Config} */
export default {
  content: ['./src/renderer/**/*.{html,js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        ic: {
          dark: '#080808',
          bg: '#0f0f0f',
          card: '#161616',
          border: '#272727',
          gold: '#c9a227',
          'gold-dark': '#9e7e1a',
          red: '#d32f2f',
          'red-dark': '#b71c1c',
          text: '#e8e8e8',
          muted: '#888888',
          accent: '#1e3a5f',
          green: '#2e7d32',
          purple: '#6a1b9a',
        }
      },
      fontFamily: {
        display: ['"Impact"', '"Arial Black"', 'sans-serif'],
        body: ['"Segoe UI"', 'Tahoma', 'sans-serif'],
      },
      backgroundImage: {
        'gradient-ring': 'linear-gradient(135deg, #c9a227 0%, #f5d060 50%, #c9a227 100%)',
      }
    }
  },
  plugins: []
}

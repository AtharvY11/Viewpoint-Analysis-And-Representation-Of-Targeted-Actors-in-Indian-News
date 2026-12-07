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
        paper: {
          DEFAULT: '#E8E9DF',
          dark: '#DADBCF',
        },
        sage: {
          DEFAULT: '#A9B887',
          60: 'rgba(169, 184, 135, 0.6)',
          30: 'rgba(169, 184, 135, 0.3)',
        },
        olive: {
          DEFAULT: '#2E3D28',
          80: 'rgba(46, 61, 40, 0.8)',
          60: 'rgba(46, 61, 40, 0.6)',
          40: 'rgba(46, 61, 40, 0.4)',
          20: 'rgba(46, 61, 40, 0.2)',
          10: 'rgba(46, 61, 40, 0.1)',
          5: 'rgba(46, 61, 40, 0.05)',
        },
        // Polarity semantics
        polarity: {
          positive: '#A9B887',
          negative: '#2E3D28',
          factual: 'rgba(46, 61, 40, 0.20)',
          none: '#DADBCF',
        }
      },
      fontFamily: {
        serif: ['Fraunces', 'Georgia', 'serif'],
        sans: ['Inter', 'system-ui', 'sans-serif'],
        devanagari: ['"Noto Sans Devanagari"', 'sans-serif'],
      },
      boxShadow: {
        'olive-soft': '0 4px 20px -2px rgba(46, 61, 40, 0.08)',
        'olive-card': '0 2px 10px rgba(46, 61, 40, 0.06), 0 1px 3px rgba(46, 61, 40, 0.04)',
        'olive-deep': '0 10px 30px -4px rgba(46, 61, 40, 0.16)',
      },
      borderRadius: {
        'card': '14px',
      },
    },
  },
  plugins: [],
}

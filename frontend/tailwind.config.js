/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      fontFamily: {
        sans: ['"DM Sans"', 'sans-serif'],
        mono: ['"JetBrains Mono"', 'monospace'],
        display: ['"Syne"', 'sans-serif'],
      },
      colors: {
        slate: {
          950: '#0a0f1e',
        },
        brand: {
          50:  '#edfcf4',
          100: '#d3f8e4',
          200: '#aaf0cd',
          300: '#72e3ae',
          400: '#38ce8a',
          500: '#15b371',
          600: '#0b9259',
          700: '#0a7449',
          800: '#0b5c3b',
          900: '#0a4c31',
          950: '#042b1c',
        },
        amber: {
          450: '#fbbf24',
        },
      },
      animation: {
        'fade-in': 'fadeIn 0.4s ease forwards',
        'slide-up': 'slideUp 0.35s ease forwards',
        'pulse-dot': 'pulseDot 2s cubic-bezier(0.4,0,0.6,1) infinite',
      },
      keyframes: {
        fadeIn: {
          from: { opacity: 0 },
          to: { opacity: 1 },
        },
        slideUp: {
          from: { opacity: 0, transform: 'translateY(12px)' },
          to: { opacity: 1, transform: 'translateY(0)' },
        },
        pulseDot: {
          '0%,100%': { opacity: 1 },
          '50%': { opacity: 0.4 },
        },
      },
      boxShadow: {
        'glow-green': '0 0 20px rgba(21,179,113,0.25)',
        'card': '0 1px 3px rgba(0,0,0,0.4), 0 1px 2px rgba(0,0,0,0.3)',
        'card-hover': '0 8px 24px rgba(0,0,0,0.5)',
      },
    },
  },
  plugins: [],
}

/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ['./src/**/*.{js,jsx,ts,tsx}'],
  theme: {
    extend: {
      colors: {
        black:      '#0C0C0C',
        dark:       '#141414',
        dark2:      '#1A1A1A',
        dark3:      '#222222',
        dark4:      '#2C2C2C',
        gold:       '#D4A853',
        'gold2':    '#F0C97A',
        'gold-dim': '#7A5C20',
        cream:      '#F0EBE0',
        muted:      '#6A6358',
        'muted2':   '#8A8070',
        green2:     '#52B788',
        red2:       '#E05C4B',
        blue:       '#4A90D9',
      },
      fontFamily: {
        serif: ['"Cormorant Garamond"', 'Georgia', 'serif'],
        sans:  ['"Outfit"', 'system-ui', 'sans-serif'],
        mono:  ['"JetBrains Mono"', 'monospace'],
      },
      keyframes: {
        glow: {
          '0%,100%': { textShadow: '0 0 20px rgba(212,168,83,0.3)' },
          '50%':     { textShadow: '0 0 40px rgba(212,168,83,0.6), 0 0 80px rgba(212,168,83,0.15)' },
        },
        fadeIn: {
          from: { opacity: '0' },
          to:   { opacity: '1' },
        },
        slideUp: {
          from: { opacity: '0', transform: 'translateY(14px)' },
          to:   { opacity: '1', transform: 'translateY(0)' },
        },
        pulse2: {
          '0%,100%': { opacity: '1' },
          '50%':     { opacity: '0.5' },
        },
      },
      animation: {
        glow:      'glow 3s ease-in-out infinite',
        'fade-in': 'fadeIn 0.35s ease forwards',
        'slide-up':'slideUp 0.35s ease forwards',
        pulse2:    'pulse2 2s ease-in-out infinite',
      },
    },
  },
  plugins: [],
};

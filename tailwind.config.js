/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx,ts,tsx}'],
  darkMode: 'class',
  theme: {
    extend: {
      fontFamily: {
        sans: ['Inter', 'Noto Sans Devanagari', 'sans-serif'],
        heading: ['Inter', 'Noto Sans Devanagari', 'sans-serif'],
      },
      colors: {
        navy: {
          50: '#f0f4f8',
          100: '#d9e2ec',
          200: '#bcccdc',
          300: '#9fb3c8',
          400: '#627d98',
          500: '#133e87',
          600: '#0f326e',
          700: '#0c2756',
          800: '#0b2545',
          850: '#091e38',
          900: '#07162c',
          950: '#040d1a',
        },
        saffron: {
          50: '#fff7ed',
          100: '#ffedd5',
          200: '#fed7aa',
          300: '#fdba74',
          400: '#fb923c',
          500: '#ff671f',
          600: '#ea580c',
          700: '#c2410c',
          800: '#9a3412',
          900: '#7c2d12',
          950: '#431407',
        },
        tiranga: {
          green: '#046a38',
          saffron: '#ff671f',
          blue: '#000080',
          ashoka: '#06038D',
        },
      },
      borderRadius: {
        '2xl': '1rem',
        '3xl': '1.5rem',
      },
      boxShadow: {
        subtle: '0 1px 3px 0 rgba(0, 0, 0, 0.05), 0 1px 2px 0 rgba(0, 0, 0, 0.03)',
        card: '0 4px 6px -1px rgba(11, 37, 69, 0.06), 0 2px 4px -1px rgba(11, 37, 69, 0.04)',
        'card-hover': '0 12px 24px -4px rgba(11, 37, 69, 0.12), 0 4px 8px -2px rgba(11, 37, 69, 0.06)',
        glass: '0 8px 32px 0 rgba(11, 37, 69, 0.12)',
        'glow-saffron': '0 0 20px -3px rgba(255, 103, 31, 0.35)',
        'glow-emerald': '0 0 20px -3px rgba(4, 106, 56, 0.35)',
      },
      animation: {
        fadeIn: 'fadeIn 0.25s cubic-bezier(0.16, 1, 0.3, 1)',
        'pulse-subtle': 'pulseSubtle 3s cubic-bezier(0.4, 0, 0.6, 1) infinite',
        'blob-1': 'blobFloat1 18s ease-in-out infinite',
        'blob-2': 'blobFloat2 22s ease-in-out infinite',
      },
      keyframes: {
        fadeIn: {
          '0%': { opacity: '0', transform: 'translateY(6px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
        pulseSubtle: {
          '0%, 100%': { opacity: '1' },
          '50%': { opacity: '0.85' },
        },
        blobFloat1: {
          '0%, 100%': { transform: 'translate(0px, 0px) scale(1)' },
          '50%': { transform: 'translate(20px, -20px) scale(1.05)' },
        },
        blobFloat2: {
          '0%, 100%': { transform: 'translate(0px, 0px) scale(1)' },
          '50%': { transform: 'translate(-25px, 20px) scale(0.95)' },
        },
      },
    },
  },
  plugins: [],
};

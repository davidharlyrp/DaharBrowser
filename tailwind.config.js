/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        army: {
          50: '#f6f7f2',
          100: '#ebede1',
          200: '#d3d8bc',
          300: '#b3bc8d',
          400: '#8e9a5d',
          500: '#6f7c41',
          600: '#576333',
          700: '#434c28',
          800: '#383f23',
          900: '#313621',
          950: '#191c10',
        },
        dahar: {
          bg: '#0a0a0a',
          surface: '#141414',
          surfaceHover: '#1a1a1a',
          border: '#262626',
          text: '#e5e5e5',
          textMuted: '#737373',
          accent: '#8e9a5d', // army.400
          accentHover: '#b3bc8d', // army.300
          accentMuted: '#313621', // army.900
          danger: '#ef4444',
          warning: '#f59e0b',
          info: '#3b82f6',
        }
      },
      fontFamily: {
        mono: ['JetBrains Mono', 'Fira Code', 'monospace'],
        sans: ['Inter', 'system-ui', 'sans-serif'],
      },
      fontSize: {
        '2xs': '0.625rem',
      },
      spacing: {
        '18': '4.5rem',
        '22': '5.5rem',
      },
      borderRadius: {
        'sm': '2px',
        'DEFAULT': '4px',
        'md': '6px',
        'lg': '8px',
      },
      animation: {
        'pulse-slow': 'pulse 3s cubic-bezier(0.4, 0, 0.6, 1) infinite',
        'slide-in': 'slideIn 0.2s ease-out',
        'fade-in': 'fadeIn 0.15s ease-out',
      },
      keyframes: {
        slideIn: {
          '0%': { transform: 'translateX(-10px)', opacity: '0' },
          '100%': { transform: 'translateX(0)', opacity: '1' },
        },
        fadeIn: {
          '0%': { opacity: '0' },
          '100%': { opacity: '1' },
        },
      },
    },
  },
  plugins: [],
}

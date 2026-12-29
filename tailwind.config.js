/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        ink: '#10231A',
        paper: '#F5F6F3',
        lime: '#C7F284',
        brand: {
          DEFAULT: '#0E7A53',
          dark: '#0B6243',
          soft: '#E6F4EE',
        },
      },
      fontFamily: {
        sans: ['Inter', 'Segoe UI', 'Helvetica', 'Arial', 'sans-serif'],
        display: ['Manrope', 'Inter', 'Segoe UI', 'sans-serif'],
        mono: ['JetBrains Mono', 'Fira Code', 'monospace'],
      },
      animation: {
        'marquee': 'marquee 36s linear infinite',
        'fade-in': 'fadeIn 0.2s ease-out forwards',
        'slide-up': 'slideUp 0.3s cubic-bezier(0.16, 1, 0.3, 1) forwards',
      },
      keyframes: {
        marquee: {
          '0%': { transform: 'translateX(0%)' },
          '100%': { transform: 'translateX(-50%)' },
        },
        fadeIn: {
          '0%': { opacity: '0', transform: 'scale(0.98)' },
          '100%': { opacity: '1', transform: 'scale(1)' },
        },
        slideUp: {
          '0%': { opacity: '0', transform: 'translateY(12px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
      },
      boxShadow: {
        card: '0 1px 2px rgba(16, 35, 26, 0.04), 0 8px 24px -12px rgba(16, 35, 26, 0.12)',
        lift: '0 2px 4px rgba(16, 35, 26, 0.05), 0 18px 36px -16px rgba(16, 35, 26, 0.22)',
        modal: '0 24px 64px -16px rgba(16, 35, 26, 0.35)',
      },
    },
  },
  plugins: [],
}

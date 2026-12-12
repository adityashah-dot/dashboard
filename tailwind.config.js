/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      fontFamily: {
        sans: ['Inter', 'system-ui', '-apple-system', 'Segoe UI', 'sans-serif'],
        mono: ['JetBrains Mono', 'ui-monospace', 'SFMono-Regular', 'monospace'],
      },
      colors: {
        sidebar: '#0A2239',
        'sidebar-inset': '#0E2C4A',
        'sidebar-border': '#1C3D5E',
        'sidebar-active': '#0D4F63',
        canvas: '#F5F7FA',
        card: '#FFFFFF',
        tealbrand: {
          DEFAULT: '#00A6A6',
          dark: '#028B9B',
          soft: '#E6F7F7',
        },
        navybrand: {
          DEFAULT: '#0B2D52',
          soft: '#E8EEF5',
        },
        coralbrand: {
          DEFAULT: '#F25C4D',
          soft: '#FEECEB',
        },
        skybrand: {
          DEFAULT: '#2B80D9',
          soft: '#EBF3FC',
        },
      },
      boxShadow: {
        card: '0 1px 4px rgba(15, 23, 42, 0.04), 0 0 0 1px #E6EBF1',
        'card-hover': '0 4px 14px rgba(15, 23, 42, 0.07), 0 0 0 1px #D5DFEA',
      },
    },
  },
  plugins: [],
}

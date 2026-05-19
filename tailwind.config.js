/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        halcyon: {
          primary: '#041534',
          'primary-container': '#1B2A4A',
          'primary-light': '#3D5A80',
          secondary: '#3F5D9B',
          'secondary-container': '#DCE9FF',
          success: '#2D6A4F',
          warning: '#B7791F',
          error: '#9B2226',
          neutral: '#45464E',
          background: '#F8F9FF',
          card: '#FFFFFF',
          text: '#0B1C30',
          'text-muted': '#75777F',
          border: '#C5C6CF',
          'surface-container': '#E5EEFF',
          'surface-container-low': '#EFF4FF',
        },
        risk: {
          low: { bg: '#E8F5EE', text: '#2D6A4F', border: '#2D6A4F' },
          medium: { bg: '#FEF3E2', text: '#B7791F', border: '#B7791F' },
          high: { bg: '#FDECEC', text: '#9B2226', border: '#9B2226' },
        },
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', 'sans-serif'],
      },
      borderRadius: {
        sentinel: '0.25rem',
        'sentinel-lg': '0.5rem',
      },
      maxWidth: {
        sentinel: '1024px',
      },
      boxShadow: {
        'sentinel-sm': '0 4px 12px rgba(11, 28, 48, 0.05)',
        'sentinel-md': '0 12px 24px rgba(11, 28, 48, 0.1)',
      },
    },
  },
  plugins: [],
};

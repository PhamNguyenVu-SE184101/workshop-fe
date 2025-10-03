/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        primary: {
          50: '#e3f2fd',   // Lightest blue
          100: '#bbdefb',  // Very light blue
          200: '#90caf9',  // Light blue
          300: '#64b5f6',  // Medium light blue
          400: '#42a5f5',  // Medium blue
          500: '#2196f3',  // Main blue
          600: '#1e88e5',  // Medium dark blue
          700: '#1976d2',  // Dark blue
          800: '#1565c0',  // Very dark blue
          900: '#0d47a1',  // Darkest blue
        },
        blue: {
          50: '#f0f9ff',
          100: '#e0f2fe',
          200: '#bae6fd',
          300: '#7dd3fc',
          400: '#38bdf8',
          500: '#0ea5e9',
          600: '#0284c7',
          700: '#0369a1',
          800: '#075985',
          900: '#0c4a6e',
        },
        sky: {
          50: '#f0f9ff',
          100: '#e0f2fe',
          200: '#bae6fd',
          300: '#7dd3fc',
          400: '#38bdf8',
          500: '#0ea5e9',
          600: '#0284c7',
          700: '#0369a1',
          800: '#075985',
          900: '#0c4a6e',
        }
      },
      backgroundImage: {
        'blue-gradient': 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
        'blue-white-gradient': 'linear-gradient(135deg, #e3f2fd 0%, #ffffff 50%, #f8faff 100%)',
        'primary-gradient': 'linear-gradient(135deg, #2196f3 0%, #1976d2 100%)',
      },
      animation: {
        'spin-slow': 'spin 2s linear infinite',
        'pulse-slow': 'pulse 3s infinite',
        'bounce-subtle': 'bounce 2s infinite',
        'fade-in': 'fadeIn 0.5s ease-in-out',
        'slide-up': 'slideUp 0.3s ease-out',
      },
      keyframes: {
        fadeIn: {
          '0%': { opacity: '0' },
          '100%': { opacity: '1' },
        },
        slideUp: {
          '0%': { transform: 'translateY(10px)', opacity: '0' },
          '100%': { transform: 'translateY(0)', opacity: '1' },
        },
      },
      boxShadow: {
        'blue': '0 4px 14px 0 rgba(33, 150, 243, 0.15)',
        'blue-lg': '0 10px 25px 0 rgba(33, 150, 243, 0.25)',
        'blue-xl': '0 20px 40px 0 rgba(33, 150, 243, 0.3)',
        'white': '0 4px 14px 0 rgba(255, 255, 255, 0.8)',
        'soft': '0 2px 15px 0 rgba(0, 0, 0, 0.08)',
      }
    },
  },
  plugins: [],
}
/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        pastel: {
          blue: {
            DEFAULT: '#A0C4FF',
            light: '#BDE0FE',
            subtle: '#E8F0FE',
            dark: '#6A9BE8'
          },
          pink: {
            DEFAULT: '#FFC6FF',
            light: '#FFCCD5',
            subtle: '#FFF0F5',
            dark: '#E07ABF'
          },
          green: {
            DEFAULT: '#CAFFBF',
            light: '#E5FFDF',
            dark: '#68B95A'
          },
          yellow: {
            DEFAULT: '#FDFFB6',
            light: '#FFFFE0',
            dark: '#D4B834'
          },
          orange: {
            DEFAULT: '#FFD6A5',
            light: '#FFEBD4',
            dark: '#E29755'
          },
          cream: '#F8FAFC',
          border: '#E2E8F0'
        }
      },
      borderRadius: {
        '2xl': '1rem',
        '3xl': '1.5rem',
        '4xl': '2rem',
      },
      fontFamily: {
        sans: ['"Inter"', '"Plus Jakarta Sans"', 'ui-sans-serif', 'system-ui', 'sans-serif'],
      },
      boxShadow: {
        'pastel': '0 4px 20px -2px rgba(160, 196, 255, 0.15)',
        'pastel-pink': '0 4px 20px -2px rgba(255, 198, 255, 0.2)',
        'pastel-card': '0 2px 12px 0 rgba(0, 0, 0, 0.04)',
      }
    },
  },
  plugins: [],
}


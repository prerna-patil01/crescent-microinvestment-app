/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,jsx}"],
  theme: {
    extend: {
      colors: {
        emerald: {
          900: '#064e3b',
          800: '#065f46',
          700: '#0f766e',
          600: '#10b981'
        },
        cream: '#f7f3ee',
        gold: '#d4af37',
        charcoal: '#1f2937'
      },
      fontFamily: {
        serif: ['\"Playfair Display\"', 'serif'],
        sans: ['Inter', 'system-ui']
      },
      boxShadow: {
        soft: '0 10px 30px -12px rgba(0,0,0,0.2)'
      }
    }
  },
  plugins: []
}

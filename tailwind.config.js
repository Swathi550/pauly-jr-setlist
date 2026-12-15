/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        paper: '#FFFDF4',
        surface: '#FFFFFF',
        ink: '#060505',
        muted: '#5C5949',
        brand: { DEFAULT: '#FFD50D', hover: '#E6BF00', deep: '#8A6D00', wash: '#FFF6CC' },
        amber: { DEFAULT: '#FFD50D', deep: '#8A6D00', wash: '#FFF6CC' },
        line: '#EAE2BA',
        danger: '#A4412F',
      },
      fontFamily: {
        sans: ['"Geist Variable"', 'ui-sans-serif', 'system-ui', 'sans-serif'],
        serif: ['"Newsreader Variable"', 'Georgia', 'serif'],
      },
      borderRadius: { DEFAULT: '4px', md: '6px', lg: '8px' },
      letterSpacing: { tightest: '-0.025em' },
    },
  },
  plugins: [],
}

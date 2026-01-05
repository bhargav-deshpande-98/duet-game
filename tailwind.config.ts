import type { Config } from 'tailwindcss'

export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        game: {
          bg: '#1a1a2e',
          orb1: '#ff6b6b',
          orb2: '#4ecdc4',
          obstacle: '#e8e8e8',
        }
      },
    },
  },
  plugins: [],
} satisfies Config

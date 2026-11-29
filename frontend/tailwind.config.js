/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        // Apple 2024 "Let Loose" 柔和艺术色彩体系
        rosewarm: {
          50: '#FFF5F5',
          100: '#FFE6E8',
          200: '#FFCCD2',
          500: '#EB5E55',
          600: '#D94840',
          700: '#B5352E',
        }
      }
    },
  },
  plugins: [],
}

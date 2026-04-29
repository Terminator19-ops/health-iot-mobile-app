/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ["./app/**/*.{js,jsx,ts,tsx}", "./components/**/*.{js,jsx,ts,tsx}"],
  presets: [require("nativewind/preset")],
  theme: {
    extend: {
      colors: {
        theme: {
          bg: '#ede7f9',
          surface: '#c8b3d7',
          primary: '#50256e',
          'primary-light': '#7c4a9f',
        }
      },
      fontFamily: {
        sans: ['Figtree_400Regular', 'sans-serif'],
        mono: ['RobotoMono_400Regular', 'monospace'],
      }
    },
  },
  plugins: [],
}

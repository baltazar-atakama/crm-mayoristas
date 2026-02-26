import type { Config } from "tailwindcss"

const config: Config = {
  darkMode: "media", // respeta el dark mode del sistema
  content: [
    "./app/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {},
  },
  plugins: [],
}

export default config
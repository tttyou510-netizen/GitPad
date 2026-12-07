/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        gp: {
          bg: '#0D1117',
          panel: '#161B22',
          elevated: '#1C2128',
          terminal: '#010409',
          border: '#30363D',
          push: '#238636',
          pushHover: '#2EA043',
          blue: '#2F81F7',
          warn: '#D29922',
          error: '#F85149',
          text: '#E6EDF3',
          muted: '#8B949E',
        },
      },
      fontFamily: {
        sans: ['Inter', 'ui-sans-serif', 'system-ui', '-apple-system', 'Segoe UI', 'Roboto', 'sans-serif'],
        mono: ['JetBrains Mono', 'Fira Code', 'ui-monospace', 'SFMono-Regular', 'Menlo', 'Monaco', 'Consolas', 'monospace'],
      },
    },
  },
  plugins: [],
}

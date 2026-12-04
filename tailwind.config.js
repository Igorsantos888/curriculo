/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        'neutral-light': '#FAF9F6',
        'surface-card': '#FFFFFF',
        'surface-border': '#E6E3DC',
        'brand-navy': '#1E3A8A',
        'success-emerald': '#059669',
        'accent-amber': '#D97706',
        'text-primary': '#141518',
        'text-muted': '#5A5E68',
        'state-danger': '#DC2626',
      },
      fontFamily: {
        sans: ['"Plus Jakarta Sans"', 'system-ui', 'sans-serif'],
        ats: ['"Inter"', 'system-ui', 'sans-serif'],
        editorial: ['"Merriweather"', 'Georgia', 'serif'],
        mono: ['"JetBrains Mono"', 'monospace'],
      },
    },
  },
  plugins: [],
};

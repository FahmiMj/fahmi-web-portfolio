import type { Config } from 'tailwindcss'

export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        bg: 'var(--bg)',
        elev: 'var(--bg-elev)',
        line: 'var(--line)',
        text: 'var(--text)',
        muted: 'var(--muted)',
        accent: 'var(--accent)',
        'accent-text': 'var(--accent-text)',
        'accent-2': 'var(--accent-2)',
      },
      fontFamily: {
        sans: ['Geist', 'system-ui', 'sans-serif'],
        mono: ['Geist Mono', 'ui-monospace', 'monospace'],
      },
      borderRadius: { none: '0', sm: '2px', DEFAULT: '4px' },
      maxWidth: { shell: '1600px' },
      spacing: { gutter: 'clamp(4vw, 5vw, 6vw)' },
    },
  },
  plugins: [],
} satisfies Config

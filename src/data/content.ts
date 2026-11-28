// Edit this file only. Every string on the site lives here. Each TODO marks placeholder copy.
export const profile = {
  first: 'Aehmed', // TODO: replace
  last: 'Fahmi', // TODO: replace
  initials: 'AF', // TODO: replace
  role: [['Web', 'Developer'], ['Developer', 'Web']] as [string, string][],
  city: 'Bhatkal', // TODO: replace
  tz: 'Asia/Kolkata', // TODO: replace
  email: 'hello@example.com', // TODO: replace
  availability: 'open to work',
  bio: [
    'i build fast, accessible sites and web apps, mostly in react and typescript.', // TODO: replace
    'i care about the details people feel but never notice: spacing, load time, focus order.',
    'currently studying computer science and shipping client work on the side.',
  ],
}
export const stats = [
  { label: 'years shipping', value: 4, suffix: '' }, // TODO: replace
  { label: 'projects', value: 18, suffix: '' },
  { label: 'avg lighthouse', value: 97, suffix: '' },
  { label: 'clients', value: 9, suffix: '' },
]
export const services = [
  { title: 'marketing sites & landing pages', promise: 'pages that load fast and convert.', tags: ['react', 'astro', 'seo', 'cms-free', 'motion'] },
  { title: 'web apps & dashboards', promise: 'interfaces that stay clear under real data.', tags: ['typescript', 'vite', 'charts', 'auth ui', 'forms'] },
  { title: 'design systems & component libraries', promise: 'one set of parts, used everywhere.', tags: ['tokens', 'tailwind', 'storybook', 'a11y'] },
  { title: 'performance & accessibility', promise: 'audits, then fixes you can measure.', tags: ['lighthouse', 'wcag', 'core web vitals', 'profiling'] },
] // TODO: replace
export const projects = [
  { title: 'Ledgerline', category: 'web app', year: '2026', outcome: 'cut invoice entry time from 4 min to 50 s.', stack: ['react', 'ts', 'vite'], live: 'https://example.com', repo: 'https://github.com/example/ledgerline' },
  { title: 'Tidewater', category: 'marketing site', year: '2026', outcome: 'lcp 1.3 s on throttled mobile, lighthouse 99.', stack: ['react', 'gsap', 'tailwind'], live: 'https://example.com', repo: 'https://github.com/example/tidewater' },
  { title: 'Stride', category: 'dashboard', year: '2025', outcome: 'sprint reviews dropped from 40 to 15 minutes.', stack: ['react', 'recharts'], live: 'https://example.com', repo: 'https://github.com/example/stride' },
  { title: 'Fieldnote', category: 'design system', year: '2025', outcome: '38 components, adopted by 3 teams.', stack: ['tokens', 'storybook', 'ts'], live: 'https://example.com', repo: 'https://github.com/example/fieldnote' },
] // TODO: replace
export const experience = [
  { role: 'frontend developer', company: 'Studio North', years: '2025 — now', impact: 'own the component library and release pipeline.' },
  { role: 'freelance web developer', company: 'self-employed', years: '2023 — 2025', impact: 'shipped nine client sites, all above 95 lighthouse.' },
  { role: 'web intern', company: 'Brightpath', years: '2022 — 2023', impact: 'rebuilt the checkout flow, +11% completion.' },
] // TODO: replace
export const stack = ['React', 'TypeScript', 'Vite', 'Next.js', 'Tailwind', 'GSAP', 'Three.js', 'Node', 'PostgreSQL', 'Figma', 'Git', 'Vercel', 'Astro', 'Storybook', 'Vitest', 'Playwright', 'Zod', 'Prisma', 'Docker', 'Linux']
export const socials = [
  { label: 'GitHub', href: 'https://github.com/FahmiMj' },
  { label: 'LinkedIn', href: 'https://linkedin.com/in/example' }, // TODO: replace
  { label: 'X', href: 'https://x.com/example' }, // TODO: replace
]
export const nav = [['about', '#about'], ['work', '#work'], ['contact', '#contact']] as const

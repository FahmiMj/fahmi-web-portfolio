// Edit this file only. Every string on the site lives here.
// Sourced from github.com/FahmiMj and aehmed-fahmi-portfolio.vercel.app — keep it in sync.
export const profile = {
  first: 'Aehmed',
  last: 'Fahmi',
  initials: 'AF',
  role: [['Web', 'Developer'], ['Linux', 'Ricer']] as [string, string][],
  city: 'Bhatkal',
  tz: 'Asia/Kolkata',
  email: 'ahmedfahmi599@gmail.com',
  availability: 'open to work',
  bio: [
    'i build tools that feel good to use: hid consoles, linux installers, and the uis around them.',
    'i break and rebuild my linux setup for fun — fedora, hyprland, and a shell i keep rewriting.',
    'b.e. computer science at aitm, bhatkal. on github since 2020.',
  ],
}
export const stats = [
  { label: 'public repos', value: 6, suffix: '' },
  { label: 'commits shipped', value: 71, suffix: '' },
  { label: 'stars earned', value: 3, suffix: '' },
  { label: 'languages', value: 8, suffix: '' },
]
export const services = [
  { title: 'desktop apps & hardware tooling', promise: 'usb hid, real-time frames, a preview you can orbit.', tags: ['electron', 'webhid', 'js', 'web workers'] },
  { title: 'linux setups & installers', promise: 'one command from fresh fedora to a full desktop.', tags: ['bash', 'fedora', 'rpm fusion', 'copr', 'gum'] },
  { title: 'sites & web uis', promise: 'fast, animated, accessible by default.', tags: ['react', 'ts', 'vite', 'tailwind', 'gsap'] },
  { title: 'games & realtime', promise: 'godot scenes, shaders, and a playable prototype.', tags: ['godot', 'gdscript', 'gdshader', 'python'] },
]
// `art` feeds the warp carousel card: mesh colours are spread over a 6x7 grid and smoothed.
type Art = { mesh: string[]; accent: string; glow: string; numeral: [string, string] }
type Project = { title: string; category: string; year: string; outcome: string; stack: string[]; live?: string; repo?: string; art: Art }
export const projects: Project[] = [
  {
    title: 'Hydra 10 RGB Control', category: 'desktop app', year: '2026',
    outcome: 'streams lighting to a keyboard at 30 fps with a live 3d preview.',
    stack: ['electron', 'webhid', 'js'],
    live: 'https://fahmimj.github.io/Hydra-10-RGB-Control/',
    repo: 'https://github.com/FahmiMj/Hydra-10-RGB-Control',
    art: { mesh: ['#120014', '#2b0a3d', '#4a0f6b', '#8a1fb0', '#1a0522', '#c04ef0', '#08000a', '#5c1280'], accent: '#f0a6ff', glow: '#c04ef0', numeral: ['#fff2ff', '#e6b8ff'] as [string, string] },
  },
  {
    title: 'Caelestia on Fedora', category: 'linux installer', year: '2026',
    outcome: 'turns a fresh fedora install into a full caelestia desktop in one command.',
    stack: ['bash', 'gum', 'rpm fusion', 'copr'],
    repo: 'https://github.com/FahmiMj/caelestia-fedora',
    art: { mesh: ['#04141a', '#0a2a33', '#124a57', '#1f7f8f', '#071f26', '#4fc3d9', '#020b0e', '#0f3d47'], accent: '#8fe6f2', glow: '#2ba7bd', numeral: ['#f0fdff', '#b8ecf5'] as [string, string] },
  },
  {
    title: 'GTA 7 — Godot Edition', category: 'game', year: '2026',
    outcome: 'an open-world parody in godot 4: gdscript scenes, python tooling, zero budget.',
    stack: ['godot', 'gdscript', 'python'],
    repo: 'https://github.com/FahmiMj/godot-gta7',
    art: { mesh: ['#0a1020', '#16294d', '#2a4a7a', '#4a7fbf', '#0d1a30', '#7fb0e0', '#050810', '#1d3a5c'], accent: '#9fc7ee', glow: '#478cbf', numeral: ['#f4f9ff', '#c2dbf2'] as [string, string] },
  },
  {
    title: 'Hydra 10 SignalRGB', category: 'plugin', year: '2026',
    outcome: 'software-level rgb sync for a board the vendor locked to presets.',
    stack: ['signalrgb', 'js', 'hid'],
    repo: 'https://github.com/FahmiMj/portronics-hydra-10-SignalRGB-Plugin',
    art: { mesh: ['#0f0316', '#2a0a3a', '#4d1366', '#8f2ab0', '#170520', '#e05fd0', '#070110', '#6b1a8a'], accent: '#ff9ae0', glow: '#ff3ec8', numeral: ['#fff2fb', '#f0b6e2'] as [string, string] },
  },
  {
    title: 'LuckyTest', category: 'minecraft mod', year: '2026',
    outcome: 'a fabric mod adding a lucky coin and a food block to minecraft 26.3.',
    stack: ['java', 'fabric', 'gradle'],
    repo: 'https://github.com/FahmiMj/luckytest',
    art: { mesh: ['#05130a', '#0e2a14', '#1b4a24', '#3f8a4a', '#0a1f0e', '#79c47f', '#020805', '#245c2c'], accent: '#b6f0b8', glow: '#4fbf5a', numeral: ['#f2fff2', '#c0eec2'] as [string, string] },
  },
]
export const experience = [
  { role: 'computer science student', company: 'aitm, bhatkal', years: '2025 — 2029', impact: 'b.e. cse — building side projects the whole way through.' },
  { role: 'author & maintainer', company: 'hydra 10 rgb control', years: '2026 — now', impact: 'electron + webhid console, 28 commits, a browser demo on pages.' },
  { role: 'author & maintainer', company: 'caelestia-fedora', years: '2026 — now', impact: 'one-command fedora installer for the caelestia desktop.' },
  { role: 'co-author', company: 'gta 7 — godot edition', years: '2026', impact: 'open-world parody built with two friends and no budget.' },
]
export const stack = ['Python', 'C', 'C++', 'Java', 'JavaScript', 'TypeScript', 'Bash', 'Lua', 'GDScript', 'Godot', 'Electron', 'WebHID', 'React', 'Vite', 'Tailwind', 'GSAP', 'HTML', 'CSS', 'Git', 'Linux', 'Fedora', 'Hyprland', 'Neovim']
export const socials = [
  { label: 'GitHub', href: 'https://github.com/FahmiMj' },
  { label: 'Email', href: 'mailto:ahmedfahmi599@gmail.com' },
  { label: 'Portfolio v1', href: 'https://aehmed-fahmi-portfolio.vercel.app' },
]
export const nav = [['about', '#about'], ['work', '#work'], ['contact', '#contact']] as const

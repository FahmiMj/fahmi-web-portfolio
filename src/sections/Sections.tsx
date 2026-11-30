import { useRef, useState, type CSSProperties } from 'react'
import { ArrowLeft, ArrowRight, ArrowUpRight, FileCode2, Sparkles, Usb } from 'lucide-react'
import { gsap, useGSAP } from '../lib/gsap'
import { Spotlight } from '../components/Spotlight'
import { Magnetic } from '../components/Magnetic'
import { ToolDock, type DockItem } from '../components/ToolDock'
import { WarpCarousel } from '../components/WarpCarousel'
import type { WarpApi, WarpCard } from '../types/warp'
import { experience, profile, projects, services, socials, stats } from '../data/content'

import cLogo from '../assets/logos/c.svg'
import cppLogo from '../assets/logos/cplusplus.svg'
import cssLogo from '../assets/logos/css.svg'
import electronLogo from '../assets/logos/electron.svg'
import fedoraLogo from '../assets/logos/fedora.svg'
import gitLogo from '../assets/logos/git.svg'
import bashLogo from '../assets/logos/gnubash.svg'
import godotLogo from '../assets/logos/godotengine.svg'
import htmlLogo from '../assets/logos/html5.svg'
import hyprlandLogo from '../assets/logos/hyprland.svg'
import javaLogo from '../assets/logos/java.svg'
import jsLogo from '../assets/logos/javascript.svg'
import linuxLogo from '../assets/logos/linux.svg'
import luaLogo from '../assets/logos/lua.svg'
import neovimLogo from '../assets/logos/neovim.svg'
import pythonLogo from '../assets/logos/python.svg'
import reactLogo from '../assets/logos/react.svg'
import tailwindLogo from '../assets/logos/tailwindcss.svg'
import tsLogo from '../assets/logos/typescript.svg'
import viteLogo from '../assets/logos/vite.svg'

const Head = ({ n, t }: { n: string; t: string }) => (
  <h2 data-reveal className="label !text-accent-text mb-12">{n} / {t}</h2>
)

// Built once at module scope so the carousel effect never re-runs.
const cards: WarpCard[] = projects.map((p, i) => ({
  title: p.title,
  value: String(i + 1).padStart(2, '0'),
  unit: p.year,
  footer: p.category,
  detail: (['ring', 'wave', 'cross', 'slider'] as const)[i % 4],
  numeral: ['#f1f3e9', '#c5fa76'],
  accent: '#c5fa76',
  glow: '#68845f',
  labels: p.stack.slice(0, 3),
  mesh: ['#343b35', '#222722', '#363b36', '#202420', '#171b17'],
}))

const mark = (url: string) => <span className="tool-dock__mask" style={{ '--mark': `url("${url}")` } as CSSProperties} />

const racks: { label: string; items: DockItem[] }[] = [
  {
    label: 'Languages',
    items: [
      { label: 'Python', icon: mark(pythonLogo) },
      { label: 'TypeScript', icon: mark(tsLogo) },
      { label: 'JavaScript', icon: mark(jsLogo) },
      { label: 'C', icon: mark(cLogo) },
      { label: 'C++', icon: mark(cppLogo) },
      { label: 'Java', icon: mark(javaLogo) },
      { label: 'Bash', icon: mark(bashLogo) },
      { label: 'Lua', icon: mark(luaLogo) },
      { label: 'GDScript', icon: <FileCode2 strokeWidth={1.5} /> },
    ],
  },
  {
    label: 'Web & apps',
    items: [
      { label: 'React', icon: mark(reactLogo) },
      { label: 'Vite', icon: mark(viteLogo) },
      { label: 'Tailwind', icon: mark(tailwindLogo) },
      { label: 'GSAP', icon: <Sparkles strokeWidth={1.5} /> },
      { label: 'HTML', icon: mark(htmlLogo) },
      { label: 'CSS', icon: mark(cssLogo) },
      { label: 'Electron', icon: mark(electronLogo) },
      { label: 'WebHID', icon: <Usb strokeWidth={1.5} /> },
    ],
  },
  {
    label: 'Systems & tools',
    items: [
      { label: 'Git', icon: mark(gitLogo) },
      { label: 'Linux', icon: mark(linuxLogo) },
      { label: 'Fedora', icon: mark(fedoraLogo) },
      { label: 'Hyprland', icon: mark(hyprlandLogo) },
      { label: 'Neovim', icon: mark(neovimLogo) },
      { label: 'Godot', icon: mark(godotLogo) },
    ],
  },
]

const moduleCount = racks.reduce((total, rack) => total + rack.items.length, 0)

export function Skills() {
  const [inspected, setInspected] = useState<string | null>(null)
  return (
    <section id="skills" className="shell skills">
      <figure className="specimen toolbench">
        <figcaption className="instrument-bar"><span>Fig. 02 / Toolchain</span><span>{moduleCount} modules</span></figcaption>
        <div className="toolbench-stage">
          {racks.map((rack, i) => (
            <div className="toolbench-rack" key={rack.label}>
              <p className="toolbench-rack__label"><span>Rack {String(i + 1).padStart(2, '0')}</span><strong>{rack.label}</strong></p>
              <ToolDock items={rack.items} label={`${rack.label} skills`} onActive={setInspected} />
            </div>
          ))}
        </div>
        <div className="instrument-bar"><span>Hover a module to inspect</span><span aria-live="polite" className="text-accent">{inspected ?? 'Standby'}</span></div>
      </figure>
    </section>
  )
}

export function About() {
  const ref = useRef<HTMLElement>(null)
  useGSAP(() => {
    const media = gsap.matchMedia()
    media.add({ motion: '(prefers-reduced-motion: no-preference)', wide: '(min-width: 768px)' }, context => {
      if (!context.conditions?.motion) return
      const travel = context.conditions.wide ? 64 : 24
      const timeline = gsap.timeline({
        defaults: { ease: 'none' },
        scrollTrigger: { trigger: ref.current, start: 'top bottom', end: 'bottom top', scrub: .45 },
      })
      timeline.fromTo('.about-copy', { y: travel }, { y: -travel / 2, duration: 1 }, 0)
        .fromTo('.about-stats', { y: travel * 1.4 }, { y: -travel, duration: 1 }, 0)
        .from('.about-line', { opacity: .65, stagger: .065, duration: .22 }, 0)
    }, ref)
    return () => media.revert()
  }, { scope: ref })
  return (
    <section ref={ref} id="about" className="shell scroll-mt-24 py-32 grid md:grid-cols-2 gap-16">
      <div className="about-copy">
        <h2 className="label !text-accent-text mb-12">01 / about</h2>
        {profile.bio.map(l => <p key={l} className="about-line text-2xl leading-snug mb-4 max-w-[34ch]">{l}</p>)}
      </div>
      <dl className="about-stats grid grid-cols-2 border border-line self-start mt-10 md:mt-0">
        {stats.map(s => (
          <div key={s.label} className="p-8 border border-line -m-px">
            <dd data-count={s.value} className="font-mono text-6xl">{s.value}{s.suffix}</dd>
            <dt className="label mt-3">{s.label}</dt>
          </div>
        )) }
      </dl>
    </section>
  )
}

export function Services() {
  return (
    <section className="shell py-32">
      <Head n="03" t="what i do" />
      <div className="grid md:grid-cols-2 gap-px">
        {services.map((s, i) => (
          <Spotlight as="article" key={s.title} data-reveal className="card p-8 min-h-[280px] flex flex-col justify-between relative">
            <ArrowUpRight className="arrow absolute top-8 right-8 text-accent-text" size={22} aria-hidden="true" />
            <div>
              <span className="font-mono text-muted text-sm">0{i + 1}</span>
              <h3 className="text-3xl font-medium mt-3 max-w-[18ch] tracking-tight">{s.title}</h3>
              <p className="text-muted mt-3">{s.promise}</p>
            </div>
            <ul className="flex flex-wrap gap-2 mt-8">{s.tags.map(t => <li key={t} className="label border border-line rounded-full px-3 py-1">{t}</li>)}</ul>
          </Spotlight>
        ))}
      </div>
    </section>
  )
}

export function Work() {
  const [active, setActive] = useState(0)
  const [api, setApi] = useState<WarpApi | null>(null)
  const p = projects[active]
  function select(index: number) {
    const next = (index + projects.length) % projects.length
    if (api) api.goTo(next)
    else setActive(next)
  }
  return (
    <section id="work" className="shell scroll-mt-24 py-24 md:py-32" aria-label="selected work">
      <div className="flex flex-wrap items-end justify-between gap-6">
        <div className="mb-10">
          <p className="label mb-3">02 / project directory</p>
          <h2 className="text-5xl font-medium tracking-tight md:text-7xl">Selected work<span className="text-accent">.</span></h2>
        </div>
        <div className="mb-12 flex items-center gap-2">
          <span className="label mr-3 hidden sm:block">Browse projects</span>
          <button type="button" onClick={() => select(active - 1)} aria-label="previous project" className="hairline grid size-10 place-items-center hover:text-accent-text"><ArrowLeft size={16} aria-hidden="true" /></button>
          <button type="button" onClick={() => select(active + 1)} aria-label="next project" className="hairline grid size-10 place-items-center hover:text-accent-text"><ArrowRight size={16} aria-hidden="true" /></button>
        </div>
      </div>

      <div className="grid gap-10 lg:grid-cols-[minmax(0,0.85fr)_minmax(0,1.15fr)] lg:items-center">
        <div key={p.title} className="swap-in">
          <div className="flex items-baseline gap-4 font-mono">
            <span className="text-6xl leading-none">{String(active + 1).padStart(2, '0')}</span>
            <span className="label">/ {String(projects.length).padStart(2, '0')}</span>
          </div>
          <h3 className="mt-8 text-4xl font-medium tracking-tight md:text-5xl">{p.title}</h3>
          <p className="label mt-3">{p.category} · {p.year}</p>
          <p className="mt-6 max-w-[36ch] text-lg leading-snug text-muted">{p.outcome}</p>
          <ul className="mt-6 flex flex-wrap gap-2">{p.stack.map(t => <li key={t} className="label border border-line rounded-full px-3 py-1">{t}</li>)}</ul>
          <div className="label mt-8 flex gap-6 !text-text">
            {p.live && <a href={p.live} className="inline-flex items-center gap-1 hover:text-accent-text" aria-label={`${p.title} live site`}>live <ArrowUpRight size={14} /></a>}
            {p.repo && <a href={p.repo} className="inline-flex items-center gap-1 hover:text-accent-text" aria-label={`${p.title} repository`}>repo <ArrowUpRight size={14} /></a>}
          </div>
        </div>

        <figure className="specimen project-viewer">
          <figcaption className="instrument-bar"><span>Fig. 02 / Project archive</span><span>AF—02</span></figcaption>
          <WarpCarousel cards={cards} onChange={setActive} onApi={setApi} ariaLabel="selected projects" />
          <div className="instrument-bar"><span>{p.category}</span><span className="text-accent">Record {cards[active].value} / {String(cards.length).padStart(2, '0')}</span></div>
        </figure>
      </div>
      <div className="project-index" role="group" aria-label="Choose a project">
        {projects.map((project, i) => <button type="button" key={project.title} aria-pressed={active === i} onClick={() => select(i)}>{project.title}</button>)}
      </div>
    </section>
  )
}

export function Experience() {
  return (
    <section className="shell py-32">
      <Head n="04" t="experience" />
      <ol className="relative border-l border-line ml-2">
        {experience.map(e => (
          <li key={e.company} data-reveal className="pl-8 pb-14 relative grid md:grid-cols-[1fr_auto] gap-2">
            <span className="absolute -left-[5px] top-2 size-[9px] rounded-full bg-accent" aria-hidden="true" />
            <div><h3 className="text-2xl font-medium">{e.role}, <span className="text-muted">{e.company}</span></h3><p className="text-muted mt-1">{e.impact}</p></div>
            <span className="font-mono text-sm text-muted">{e.years}</span>
          </li>
        ))}
      </ol>
    </section>
  )
}

export function Contact() {
  return (
    <section id="contact" className="shell scroll-mt-24 pt-32 pb-10">
      <Head n="05" t="contact" />
      <h2 data-reveal className="text-[clamp(40px,8.5vw,120px)] font-medium tracking-[-0.03em] leading-none">let&apos;s build something.</h2>
      <div className="mt-12"><Magnetic href={`mailto:${profile.email}`}>{profile.email}</Magnetic></div>
      <ul className="mt-16 border-t border-line">
        {socials.map(s => (
          <li key={s.label} className="border-b border-line"><a href={s.href} className="flex justify-between items-center py-5 text-xl hover:text-accent-text">{s.label}<ArrowUpRight size={20} aria-hidden="true" /></a></li>
        ))}
      </ul>
      <footer className="mt-20 flex flex-wrap justify-between gap-4 label">
        <span>{profile.initials}</span><span>designed &amp; built by me · {new Date().getFullYear()}</span><a href="#top" className="hover:text-accent-text">back to top</a>
      </footer>
    </section>
  )
}

import { useRef } from 'react'
import { ArrowUpRight } from 'lucide-react'
import { gsap, useGSAP } from '../lib/gsap'
import { Spotlight } from '../components/Spotlight'
import { Magnetic } from '../components/Magnetic'
import { experience, profile, projects, services, socials, stack, stats } from '../data/content'

const Head = ({ n, t }: { n: string; t: string }) => (
  <h2 data-reveal className="label !text-accent-text mb-12">{n} / {t}</h2>
)

const logos = Object.entries(import.meta.glob<string>('../assets/logos/*.svg', { eager: true, query: '?url', import: 'default' }))

export function Marquee() {
  const row = (rev: boolean) => (
    <div className="fade-x overflow-hidden" aria-hidden="true">
      <div className={`marq ${rev ? 'rev' : ''}`}>
        {[...logos, ...logos].map(([k, u], i) => (
          <span key={`${k}${i}`} className="logo" style={{ maskImage: `url(${u})`, WebkitMaskImage: `url(${u})` }} />
        ))}
      </div>
    </div>
  )
  return (
    <section aria-label="tools i use" className="py-16 border-y border-line flex flex-col gap-8">
      <p className="sr-only">{stack.join(', ')}</p>
      {row(false)}{row(true)}
    </section>
  )
}

export function About() {
  return (
    <section id="about" className="shell py-32 grid md:grid-cols-2 gap-16">
      <div>
        <Head n="01" t="about" />
        {profile.bio.map(l => <p key={l} data-reveal className="text-2xl leading-snug mb-4 max-w-[34ch]">{l}</p>)}
      </div>
      <dl className="grid grid-cols-2 border border-line self-start mt-10 md:mt-0">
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
      <Head n="02" t="what i do" />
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
  const sec = useRef<HTMLElement>(null)
  const track = useRef<HTMLDivElement>(null)
  useGSAP(() => {
    const mm = gsap.matchMedia()
    mm.add('(min-width: 768px) and (prefers-reduced-motion: no-preference)', () => {
      const dist = () => (track.current?.scrollWidth ?? 0) - window.innerWidth
      gsap.to(track.current, { x: () => -dist(), ease: 'none', scrollTrigger: { trigger: sec.current, pin: true, scrub: 0.6, end: () => `+=${dist()}`, invalidateOnRefresh: true } })
    })
  }, { scope: sec })
  return (
    <section ref={sec} id="work" className="md:h-screen md:flex md:flex-col md:justify-center overflow-hidden py-24 md:py-0" aria-label="selected work">
      <div className="shell w-full"><Head n="03" t="selected work" /></div>
      <div ref={track} className="flex flex-col md:flex-row gap-8 px-[5vw] md:w-max">
        {projects.map((p, i) => (
          <Spotlight as="article" key={p.title} className="md:w-[62vw] md:max-w-[900px] border border-line p-6 md:p-8 bg-bg-elev/0">
            <div className="flex justify-between items-baseline">
              <span className="font-mono text-6xl text-muted">0{i + 1}</span>
              <span className="label">{p.category} · {p.year}</span>
            </div>
            <div className="mt-6 border border-line overflow-hidden group" aria-hidden="true">
              <div className="h-6 border-b border-line flex items-center gap-1.5 px-3">{[0, 1, 2].map(d => <i key={d} className="size-1.5 rounded-full bg-line" />)}</div>
              <div className="h-48 md:h-[28vh] bg-gradient-to-br from-elev to-bg grid place-items-center text-4xl tracking-tight transition-transform duration-500 group-hover:scale-[1.04]">{p.title}</div>
            </div>
            <h3 className="text-3xl font-medium mt-6 tracking-tight">{p.title}</h3>
            <p className="text-muted mt-2">{p.outcome}</p>
            <ul className="flex flex-wrap gap-2 mt-4">{p.stack.map(t => <li key={t} className="label border border-line rounded-full px-3 py-1">{t}</li>)}</ul>
            <div className="flex gap-6 mt-6 label !text-text">
              <a href={p.live} className="inline-flex items-center gap-1 hover:text-accent-text" aria-label={`${p.title} live site`}>live <ArrowUpRight size={14} /></a>
              <a href={p.repo} className="inline-flex items-center gap-1 hover:text-accent-text" aria-label={`${p.title} repository`}>repo <ArrowUpRight size={14} /></a>
            </div>
          </Spotlight>
        ))}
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
          <li key={e.role} data-reveal className="pl-8 pb-14 relative grid md:grid-cols-[1fr_auto] gap-2">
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
    <section id="contact" className="shell pt-32 pb-10">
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

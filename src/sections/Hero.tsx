import { lazy, Suspense, useEffect, useRef, useState } from 'react'
import { gsap, useGSAP } from '../lib/gsap'
import { useReducedMotion } from '../lib/useReducedMotion'
import { profile, socials } from '../data/content'

const Scene = lazy(() => import('../three/Scene'))

export function Hero({ ready }: { ready: boolean }) {
  const root = useRef<HTMLElement>(null)
  const reduced = useReducedMotion()
  const [time, setTime] = useState('')
  const [mount3d, setMount3d] = useState(false)
  useEffect(() => {
    const f = () => setTime(new Intl.DateTimeFormat('en-GB', { hour: '2-digit', minute: '2-digit', timeZone: profile.tz }).format(new Date()))
    f()
    const id = setInterval(f, 30000)
    return () => clearInterval(id)
  }, [])
  useEffect(() => { if (ready) { const t = setTimeout(() => setMount3d(true), 200); return () => clearTimeout(t) } }, [ready])
  useGSAP(() => {
    if (!ready) return
    gsap.from('.hero-line', { yPercent: 110, stagger: 0.1, duration: 0.8 })
    gsap.from('.hero-fade', { opacity: 0, y: 12, stagger: 0.08, delay: 0.5 })
  }, { scope: root, dependencies: [ready] })
  useGSAP(() => {
    if (reduced) return
    const [a, b] = ['.role-a', '.role-b']
    gsap.set(b, { yPercent: 100 })
    const o = { ease: 'power2.inOut', duration: 0.7, immediateRender: false }
    gsap.timeline({ repeat: -1 })
      .fromTo(a, { yPercent: 0 }, { yPercent: -100, ...o }, 3.3)
      .fromTo(b, { yPercent: 100 }, { yPercent: 0, ...o }, 3.3)
      .fromTo(b, { yPercent: 0 }, { yPercent: -100, ...o }, 7.3)
      .fromTo(a, { yPercent: 100 }, { yPercent: 0, ...o }, 7.3)
      .to({}, { duration: 0.01 }, 8)
  }, { scope: root, dependencies: [reduced] })
  const [r1, r2] = profile.role
  return (
    <section ref={root} id="top" className="relative min-h-[100svh] overflow-hidden">
      <div className="dotgrid" aria-hidden="true" />
      <div className="orb -left-[10vw] top-[10vh]" aria-hidden="true" />
      <div className="orb right-[-10vw] bottom-[5vh]" style={{ background: 'var(--accent-2)', animationDirection: 'reverse' }} aria-hidden="true" />
      <div className="absolute inset-y-0 left-1/2 -translate-x-1/2 w-[min(40vw,720px)] min-w-[260px] pointer-events-none [mask-image:linear-gradient(#000_75%,transparent)]" aria-hidden="true">
        {mount3d && <Suspense fallback={null}><Scene still={reduced} /></Suspense>}
      </div>
      <div className="shell relative z-10 pt-[18vh]">
        <p className="hero-fade font-mono text-accent-text text-sm tracking-widest">hello, i&apos;m</p>
        <h1 className="mt-4 font-medium tracking-[-0.03em] leading-[0.95] text-[clamp(48px,9vw,150px)]">
          <span className="block overflow-hidden"><span className="hero-line block">{profile.first}</span></span>
          <span className="block overflow-hidden"><span className="hero-line block">{profile.last}</span></span>
        </h1>
      </div>
      <div className="absolute bottom-8 inset-x-0 shell grid grid-cols-3 items-end z-10">
        <div className="label flex items-center gap-3"><span className="block w-10 h-px bg-accent" aria-hidden="true" />scroll</div>
        <div className="text-center overflow-hidden h-[2.6em] relative text-lg leading-[1.3] font-medium" aria-label={`${r1.join(' ')}`}>
          <div className="role-a absolute inset-x-0" aria-hidden="true">{r1[0]}<br />{r1[1]}</div>
          <div className="role-b absolute inset-x-0" aria-hidden="true">{r2[0]}<br />{r2[1]}</div>
        </div>
        <div className="label text-right">{profile.city}<br />{time}</div>
      </div>
      <ul className="hidden md:flex absolute right-[2vw] top-1/2 -translate-y-1/2 flex-col gap-6 z-10 label [writing-mode:vertical-rl]">
        {socials.map(s => <li key={s.label}><a href={s.href} className="hover:text-accent-text">{s.label}</a></li>)}
      </ul>
    </section>
  )
}

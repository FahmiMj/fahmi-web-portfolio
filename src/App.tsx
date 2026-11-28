import { useRef, useState } from 'react'
import { Cursor } from './components/Cursor'
import { CommandPalette } from './components/CommandPalette'
import { Grain } from './components/Grain'
import { gsap, ScrollTrigger, useGSAP } from './lib/gsap'
import { Loader } from './sections/Loader'
import { Nav } from './sections/Nav'
import { Hero } from './sections/Hero'
import { About, Contact, Experience, Marquee, Services, Work } from './sections/Sections'

export default function App() {
  const [ready, setReady] = useState(false)
  const root = useRef<HTMLDivElement>(null)
  useGSAP(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    gsap.set('[data-reveal]', { opacity: 0, y: 24 })
    ScrollTrigger.batch('[data-reveal]', { start: 'top 70%', once: true, onEnter: els => gsap.to(els, { opacity: 1, y: 0, stagger: 0.06 }) })
    gsap.utils.toArray<HTMLElement>('[data-count]').forEach(el => {
      const end = Number(el.dataset.count)
      const o = { v: 0 }
      ScrollTrigger.create({ trigger: el, start: 'top 85%', once: true, onEnter: () => gsap.to(o, { v: end, duration: 1.4, ease: 'power2.out', onUpdate: () => { el.textContent = String(Math.round(o.v)) } }) })
    })
    document.fonts.ready.then(() => ScrollTrigger.refresh())
  }, { scope: root })
  return (
    <div ref={root}>
      <a href="#main" className="skip-link">skip to content</a>
      <Grain />
      <Cursor />
      <CommandPalette />
      {!ready && <Loader onDone={() => setReady(true)} />}
      <Nav />
      <main id="main">
        <Hero ready={ready} />
        <Marquee />
        <About />
        <Services />
        <Work />
        <Experience />
        <Contact />
      </main>
    </div>
  )
}

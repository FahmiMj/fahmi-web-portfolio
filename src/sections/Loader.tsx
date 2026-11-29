// Structure adapted from 21st.dev: ravikatiyar162/ripple-pulse-loader (five concentric boxes).
// Its logo is replaced with the site monogram and the styles are rewritten to the site tokens (see .ripple-ring).
import { useRef, useState, type CSSProperties } from 'react'
import { gsap, useGSAP } from '../lib/gsap'
import { profile } from '../data/content'

export function Loader({ onDone }: { onDone: () => void }) {
  const root = useRef<HTMLDivElement>(null)
  const [n, setN] = useState(0)
  useGSAP(() => {
    const c = { v: 0 }
    gsap.timeline({ onComplete: onDone })
      .to(c, { v: 100, duration: 1.3, ease: 'power2.inOut', onUpdate: () => setN(Math.round(c.v)) })
      .to('.bar', { scaleX: 1, duration: 1.3, ease: 'power2.inOut' }, 0)
      .to(root.current, { yPercent: -100, duration: 0.7, ease: 'back.inOut(1.2)' })
  }, { scope: root })
  return (
    <div ref={root} role="status" aria-label="loading" className="fixed inset-0 z-[80] bg-bg flex flex-col justify-between p-[5vw] overflow-hidden">
      <div className="ripple" aria-hidden="true">
        {[0, 1, 2, 3, 4].map(i => (
          <div key={i} className="ripple-ring" style={{ '--i': i } as CSSProperties}>
            {i === 0 && <span className="font-mono text-xl tracking-[0.3em] pl-[0.3em]">{profile.initials}</span>}
          </div>
        ))}
      </div>
      <span className="label relative z-10">{profile.first} {profile.last}</span>
      <div className="relative z-10">
        <span className="font-mono text-[clamp(48px,10vw,140px)] tabular-nums text-text leading-none block mb-6">{String(n).padStart(3, '0')}</span>
        <div className="h-px bg-line"><div className="bar h-px bg-accent origin-left scale-x-0" /></div>
      </div>
    </div>
  )
}

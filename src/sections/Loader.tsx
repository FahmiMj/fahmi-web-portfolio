import { useRef, useState } from 'react'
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
    <div ref={root} role="status" aria-label="loading" className="fixed inset-0 z-[80] bg-bg flex flex-col justify-between p-[5vw]">
      <span className="label">{profile.initials}</span>
      <span className="font-mono text-[clamp(48px,10vw,140px)] tabular-nums text-text">{String(n).padStart(3, '0')}</span>
      <div className="h-px bg-line"><div className="bar h-px bg-accent origin-left scale-x-0" /></div>
    </div>
  )
}

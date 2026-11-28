import { useEffect, useRef } from 'react'
import { gsap } from '../lib/gsap'

export function Cursor() {
  const dot = useRef<HTMLDivElement>(null)
  const ring = useRef<HTMLDivElement>(null)
  useEffect(() => {
    if (!window.matchMedia('(pointer: fine) and (prefers-reduced-motion: no-preference)').matches) return
    const d = dot.current, r = ring.current
    if (!d || !r) return
    gsap.set([d, r], { xPercent: -50, yPercent: -50 })
    const dx = gsap.quickTo(d, 'x', { duration: 0.08 }), dy = gsap.quickTo(d, 'y', { duration: 0.08 })
    const rx = gsap.quickTo(r, 'x', { duration: 0.45 }), ry = gsap.quickTo(r, 'y', { duration: 0.45 })
    const move = (e: PointerEvent) => { gsap.to([d, r], { opacity: 1, duration: 0.3, overwrite: 'auto' }); dx(e.clientX); dy(e.clientY); rx(e.clientX); ry(e.clientY) }
    const over = (e: MouseEvent) => gsap.to(r, { scale: (e.target as HTMLElement).closest('a,button,[role=button]') ? 1.9 : 1, duration: 0.3 })
    document.documentElement.classList.add('has-cursor')
    window.addEventListener('pointermove', move)
    window.addEventListener('mouseover', over)
    return () => { document.documentElement.classList.remove('has-cursor'); window.removeEventListener('pointermove', move); window.removeEventListener('mouseover', over) }
  }, [])
  return (
    <div aria-hidden="true" className="hidden md:block pointer-events-none">
      <div ref={dot} className="fixed top-0 left-0 z-[95] size-1.5 rounded-full bg-accent opacity-0" />
      <div ref={ring} className="fixed top-0 left-0 z-[95] size-9 rounded-full border border-accent opacity-0" />
    </div>
  )
}

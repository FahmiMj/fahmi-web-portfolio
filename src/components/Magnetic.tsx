import { useRef, type ReactNode } from 'react'
import { gsap } from '../lib/gsap'

export function Magnetic({ children, href }: { children: ReactNode; href: string }) {
  const ref = useRef<HTMLAnchorElement>(null)
  const move = (e: React.MouseEvent) => {
    const r = ref.current?.getBoundingClientRect()
    if (!r) return
    gsap.to(ref.current, { x: (e.clientX - r.left - r.width / 2) * 0.15, y: (e.clientY - r.top - r.height / 2) * 0.25, duration: 0.5 })
  }
  const reset = () => gsap.to(ref.current, { x: 0, y: 0, duration: 0.6, ease: 'power3.out' })
  return (
    <a ref={ref} href={href} onMouseMove={move} onMouseLeave={reset} className="inline-block underline decoration-1 underline-offset-[0.15em] text-[clamp(28px,6vw,96px)] font-medium tracking-[-0.03em] break-all">
      {children}
    </a>
  )
}

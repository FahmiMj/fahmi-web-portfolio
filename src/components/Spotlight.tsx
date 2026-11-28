// Adapted from 21st.dev: kevingirelli/spotlight. Radix Slot dropped, tokens swapped to --accent.
import { createElement, useEffect, useRef, type ComponentProps, type CSSProperties } from 'react'
import { cn } from '../lib/cn'

const RING_MASK = 'linear-gradient(#000 0 0) content-box, linear-gradient(#000 0 0)'
const light = 'pointer-events-none absolute inset-0 -z-10 opacity-0 transition-opacity duration-300 group-hover/spot:opacity-100 group-focus-within/spot:opacity-100'

interface Props extends ComponentProps<'div'> { as?: 'div' | 'article'; size?: number }

export function Spotlight({ as = 'div', size = 340, className, children, ...rest }: Props) {
  const frame = useRef(0)
  useEffect(() => () => cancelAnimationFrame(frame.current), [])
  const circle = `${size}px circle at var(--sx, 50%) var(--sy, 50%)`
  const ring: CSSProperties = {
    background: `radial-gradient(${circle}, color-mix(in oklab, var(--accent-text) 55%, transparent), transparent 60%)`,
    mask: RING_MASK, maskComposite: 'exclude', WebkitMask: RING_MASK, WebkitMaskComposite: 'xor',
  }
  const onMove = (e: React.PointerEvent<HTMLElement>) => {
    if (e.pointerType === 'touch') return
    const t = e.currentTarget, { clientX, clientY } = e
    cancelAnimationFrame(frame.current)
    frame.current = requestAnimationFrame(() => {
      const b = t.getBoundingClientRect()
      t.style.setProperty('--sx', `${clientX - b.left}px`)
      t.style.setProperty('--sy', `${clientY - b.top}px`)
    })
  }
  return createElement(as, { ...rest, className: cn('group/spot relative isolate', className), onPointerMove: onMove },
    <span aria-hidden="true" className={light} style={{ background: `radial-gradient(${circle}, color-mix(in oklab, var(--accent-text) 10%, transparent), transparent 70%)` }} />,
    <span aria-hidden="true" className={cn(light, '-inset-px p-px')} style={ring} />,
    children)
}

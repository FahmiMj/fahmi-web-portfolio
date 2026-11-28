import { useEffect, useRef, useState } from 'react'
import { nav, profile } from '../data/content'

const items = [...nav.map(([t, h]) => ({ t: `go to ${t}`, h: h as string })), { t: 'send an email', h: `mailto:${profile.email}` }]

export function CommandPalette() {
  const [open, setOpen] = useState(false)
  const [i, setI] = useState(0)
  const box = useRef<HTMLDivElement>(null)
  useEffect(() => {
    const f = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') { e.preventDefault(); setI(0); setOpen(o => !o) }
      else if (e.key === 'Escape') setOpen(false)
    }
    window.addEventListener('keydown', f)
    return () => window.removeEventListener('keydown', f)
  }, [])
  useEffect(() => { if (open) box.current?.focus() }, [open])
  if (!open) return null
  const key = (e: React.KeyboardEvent) => {
    if (e.key === 'ArrowDown') { e.preventDefault(); setI((i + 1) % items.length) }
    if (e.key === 'ArrowUp') { e.preventDefault(); setI((i - 1 + items.length) % items.length) }
    if (e.key === 'Enter') { setOpen(false); window.location.assign(items[i].h) }
  }
  return (
    <div className="fixed inset-0 z-[96] grid place-items-start justify-center pt-[20vh] bg-[color-mix(in_srgb,var(--bg)_70%,transparent)] backdrop-blur-sm" onClick={() => setOpen(false)}>
      <div ref={box} role="dialog" aria-modal="true" aria-label="command palette" tabIndex={-1} onKeyDown={key} onClick={e => e.stopPropagation()} className="w-[min(480px,90vw)] bg-elev border border-line outline-none">
        <p className="label p-4 border-b border-line">jump to · esc to close</p>
        <ul>{items.map((it, n) => (
          <li key={it.t} onMouseEnter={() => setI(n)} className={`px-4 py-3 cursor-pointer ${n === i ? 'bg-line text-accent-text' : ''}`}
            onClick={() => { setOpen(false); window.location.assign(it.h) }}>{it.t}</li>
        ))}</ul>
      </div>
    </div>
  )
}

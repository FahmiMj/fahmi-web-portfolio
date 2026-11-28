import { useEffect, useState } from 'react'
import { Menu, X } from 'lucide-react'
import { LetterRoll } from '../components/LetterRoll'
import { nav, profile } from '../data/content'

export function Nav() {
  const [solid, setSolid] = useState(false)
  const [open, setOpen] = useState(false)
  useEffect(() => {
    const f = () => setSolid(window.scrollY > 40)
    window.addEventListener('scroll', f, { passive: true })
    return () => window.removeEventListener('scroll', f)
  }, [])
  return (
    <header className={`fixed top-0 inset-x-0 z-50 transition-colors ${solid ? 'backdrop-blur-md bg-[color-mix(in_srgb,var(--bg)_60%,transparent)] border-b border-line' : ''}`}>
      <nav aria-label="primary" className="shell flex items-center justify-between h-16">
        <a href="#top" className="font-mono text-sm tracking-widest" aria-label="home">{profile.initials}</a>
        <span className="label hidden md:flex items-center gap-2 ml-auto mr-12">
          <span className="size-1.5 rounded-full bg-accent" aria-hidden="true" />{profile.availability}
        </span>
        <ul className="hidden md:flex gap-8 label !text-text">
          {nav.map(([t, h]) => <li key={t}><a href={h}><LetterRoll text={t} /></a></li>)}
        </ul>
        <button className="md:hidden" aria-label={open ? 'close menu' : 'open menu'} aria-expanded={open} onClick={() => setOpen(!open)}>
          {open ? <X size={22} /> : <Menu size={22} />}
        </button>
      </nav>
      {open && (
        <ul className="md:hidden fixed inset-0 top-16 bg-bg flex flex-col justify-center gap-6 shell">
          {nav.map(([t, h], i) => (
            <li key={t}><a href={h} onClick={() => setOpen(false)} style={{ animationDelay: `${i * 80}ms` }} className="text-5xl font-medium tracking-tight">{t}</a></li>
          ))}
        </ul>
      )}
    </header>
  )
}

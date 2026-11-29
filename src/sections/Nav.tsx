import { useEffect, useState } from 'react'
import { Briefcase, Home, Mail, User } from 'lucide-react'
import { TubelightNav, type NavItem } from '../components/TubelightNav'
import { profile } from '../data/content'

const items: NavItem[] = [
  { name: 'home', href: '#top', icon: Home },
  { name: 'about', href: '#about', icon: User },
  { name: 'work', href: '#work', icon: Briefcase },
  { name: 'contact', href: '#contact', icon: Mail },
]

const ids = items.map(i => i.href.slice(1))
const nameById = new Map(items.map(i => [i.href.slice(1), i.name]))

export function Nav() {
  const [active, setActive] = useState('home')

  // scroll spy: the section whose top last crossed the upper third is the active one
  useEffect(() => {
    const els = ids
      .map(id => document.getElementById(id))
      .filter((el): el is HTMLElement => Boolean(el))
      .sort((a, b) => a.offsetTop - b.offsetTop)
    if (!els.length) return
    let raf = 0
    const compute = () => {
      raf = 0
      const line = window.innerHeight * 0.4
      let current = els[0].id
      for (const el of els) if (el.getBoundingClientRect().top <= line) current = el.id
      if (window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 80) current = els[els.length - 1].id
      setActive(nameById.get(current) ?? 'home')
    }
    const onScroll = () => { if (!raf) raf = requestAnimationFrame(compute) }
    compute()
    window.addEventListener('scroll', onScroll, { passive: true })
    window.addEventListener('resize', onScroll)
    return () => {
      window.removeEventListener('scroll', onScroll)
      window.removeEventListener('resize', onScroll)
      cancelAnimationFrame(raf)
    }
  }, [])

  return (
    <>
      <header className="pointer-events-none fixed inset-x-0 top-0 z-40">
        <div className="shell flex items-center justify-between pt-6">
          <a href="#top" className="pointer-events-auto flex h-11 items-center font-mono text-sm tracking-widest" aria-label="home">
            {profile.initials}
          </a>
          <span className="label hidden h-11 items-center gap-2 lg:flex">
            <span className="size-1.5 rounded-full bg-accent-text" aria-hidden="true" />
            {profile.availability}
          </span>
        </div>
      </header>
      <TubelightNav items={items} active={active} onNavigate={setActive} />
    </>
  )
}

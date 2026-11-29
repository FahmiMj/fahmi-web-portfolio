import { useState } from 'react'
import { ArrowDownRight, ArrowUpRight } from 'lucide-react'
import { profile, projects } from '../data/content'
import { useReducedMotion } from '../lib/useReducedMotion'
import { SpherePortrait } from '../components/SpherePortrait'

export function Hero() {
  const [paused, setPaused] = useState(false)
  const reduced = useReducedMotion()
  return <section id="top" className="bench shell">
    <div className="bench-intro">
      <p className="bench-kicker"><i /> Independent developer · {profile.city}, IN</p>
      <h1>{profile.first}<br/><em>{profile.last}.</em></h1>
      <p className="bench-summary">I build desktop tools, Linux setups, and interfaces that bring hardware to life.</p>
      <div className="bench-actions"><a href="#work">Explore {projects.length} projects <ArrowDownRight size={18}/></a><a href={`mailto:${profile.email}`}>Get in touch <ArrowUpRight size={16}/></a></div>
    </div>
    <figure className="specimen">
      <figcaption className="instrument-bar"><span>FIG. 01 / SPHERE PORTRAIT</span><span>AF—01</span></figcaption>
      <div className="instrument-stage"><SpherePortrait still={paused || reduced}/></div>
      <div className="instrument-bar"><span>{paused || reduced ? 'Fixed gaze' : 'Cursor-linked gaze'}</span>{!reduced && <button type="button" onClick={() => setPaused(!paused)}>{paused ? 'Resume tracking' : 'Pause tracking'}</button>}</div>
    </figure>
  </section>
}

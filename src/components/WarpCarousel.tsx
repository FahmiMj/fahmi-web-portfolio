import { useEffect, useRef, useState } from 'react'
import type { WarpApi, WarpCard } from '../types/warp'

type Props = {
  cards: WarpCard[]
  onChange?: (index: number) => void
  onApi?: (api: WarpApi | null) => void
  ariaLabel?: string
}

/**
 * React wrapper around the vanilla WebGL2 warp carousel in /public/vendor.
 * Renders nothing but a stage div; the vendor script owns the canvas.
 * Falls back to a plain list when WebGL2 is unavailable.
 */
export function WarpCarousel({ cards, onChange, onApi, ariaLabel = 'selected projects' }: Props) {
  const stage = useRef<HTMLDivElement>(null)
  const [unsupported, setUnsupported] = useState(false)
  const cb = useRef({ onChange, onApi })
  cb.current = { onChange, onApi }

  useEffect(() => {
    const el = stage.current
    if (!el) return
    let api: WarpApi | null = null

    const boot = () => {
      if (!window.WarpCarousel) return setUnsupported(true)
      api = window.WarpCarousel(el, {
        cards,
        autoplay: false,
        interval: 5,
        background: getComputedStyle(document.documentElement).getPropertyValue('--bg').trim() || '#111511',
        font: '"Geist Mono", ui-monospace, monospace',
        ariaLabel,
        onChange: i => cb.current.onChange?.(i),
      })
      if (!api) setUnsupported(true)
      cb.current.onApi?.(api)
    }

    const start = () => {
      try { boot() } catch { setUnsupported(true) }
    }
    if (window.WarpCarousel || document.readyState === 'complete') start()
    else window.addEventListener('load', start, { once: true })

    return () => {
      window.removeEventListener('load', start)
      api?.destroy()
      cb.current.onApi?.(null)
    }
  }, [cards, ariaLabel])

  if (unsupported) {
    return (
      <div className="warp-stage grid place-items-center p-8">
        <ul className="w-full max-w-sm space-y-3">
          {cards.map((c, i) => (
            <li key={c.title} className="flex items-baseline justify-between border-b border-line pb-2">
              <span>{c.title}</span>
              <span className="label">{String(i + 1).padStart(2, '0')}</span>
            </li>
          ))}
        </ul>
        <p className="label mt-6">Project directory · select a project below</p>
      </div>
    )
  }

  return <div ref={stage} className="warp-stage" />
}

import { motion, useMotionValue, useReducedMotion, useSpring, useTransform, type MotionValue, type Variants } from 'framer-motion'
import { memo, useEffect, useRef, useState, type CSSProperties, type MutableRefObject, type ReactNode } from 'react'
import { cn } from '../lib/cn'

export type DockItem = {
  /** Shown in the readout and read out by screen readers. */
  label: string
  /** Decorative mark; images should be aria-hidden. */
  icon: ReactNode
}

type Props = {
  items: DockItem[]
  label: string
  onActive?: (label: string | null) => void
  className?: string
}

/** Fixed per position so the rack leans the same way on every render. */
const TILT = [-4, 3, -2, 4, -3, 2, -4, 3, -2]
/** How many tile widths either side of the pointer still swell. */
const REACH = 1.2
/** How far a fully swollen tile rises, in tile widths. */
const LIFT = 0.16
const OVERLAP = 0.16
const MAGNIFICATION = 0.32
const SPRING = { stiffness: 520, damping: 40, mass: 0.5 }

type Layout = { centers: number[]; width: number }

function swellAt({ centers, width }: Layout, k: number, x: number) {
  const center = centers[k]
  if (!Number.isFinite(x) || center === undefined || !width) return 0
  return Math.max(0, 1 - Math.abs(x - center) / width / REACH) ** 2
}

const deal: Variants = {
  hidden: { opacity: 0, y: 14, scale: 0.9, filter: 'blur(4px)' },
  shown: ({ index, still }: { index: number; still: boolean }) => ({
    opacity: 1,
    y: 0,
    scale: 1,
    filter: 'blur(0px)',
    transition: still ? { duration: 0 } : { duration: .7, ease: [.22, 1, .36, 1], delay: index * .045 },
    transitionEnd: { filter: 'none' },
  }),
}

const DockTile = memo(function DockTile({ item, index, count, pointer, layout, still, active }: {
  item: DockItem
  index: number
  count: number
  pointer: MotionValue<number>
  layout: MutableRefObject<Layout>
  still: boolean
  active: boolean
}) {
  const lean = TILT[index % TILT.length]
  const room = OVERLAP + MAGNIFICATION / 2

  const near = useTransform(pointer, x => still ? 0 : swellAt(layout.current, index, x))
  const push = useTransform(pointer, x => {
    if (still) return 0
    const { centers, width } = layout.current
    let shift = 0
    for (let k = 0; k < centers.length; k++) {
      if (k !== index) shift += swellAt(layout.current, k, x) * (k < index ? 1 : -1)
    }
    return shift * width * room
  })

  const swell = useSpring(near, SPRING)
  const x = useSpring(push, SPRING)
  const scale = useTransform(swell, v => 1 + v * MAGNIFICATION)
  const width = layout.current.width
  const y = useTransform(swell, v => -v * LIFT * width)
  const rotate = useTransform(swell, v => lean * (1 - v))

  return (
    <motion.li
      custom={{ index, still }}
      variants={deal}
      className="tool-dock__slot"
      data-active={active || undefined}
      style={{ zIndex: count - index, marginLeft: index === 0 ? 0 : `calc(var(--dock-size) * ${-OVERLAP})` }}
    >
      <motion.div role="img" aria-label={item.label} style={{ x, y, scale, rotate }} className="tool-dock__tile">
        <span className="tool-dock__icon" aria-hidden="true">{item.icon}</span>
      </motion.div>
    </motion.li>
  )
})

/**
 * Overlapping, gently tilted tiles that swell around the pointer, open a gap
 * for the hovered module, and share one readout that glides between them.
 */
export function ToolDock({ items, label, onActive, className }: Props) {
  const rail = useRef<HTMLUListElement>(null)
  const layout = useRef<Layout>({ centers: [], width: 0 })
  const still = useReducedMotion() ?? false
  const pointer = useMotionValue(Number.POSITIVE_INFINITY)
  const [active, setActive] = useState<number | null>(null)
  const [glide, setGlide] = useState(false)
  const [at, setAt] = useState(0)
  const [text, setText] = useState(items[0]?.label ?? '')
  const current = useRef<number | null>(null)

  useEffect(() => {
    const el = rail.current
    if (!el) return
    const measure = () => {
      const slots = [...el.children] as HTMLElement[]
      layout.current = {
        centers: slots.map(li => li.offsetLeft + li.offsetWidth / 2),
        width: slots[0]?.offsetWidth ?? 0,
      }
    }
    measure()
    const observer = new ResizeObserver(measure)
    observer.observe(el)
    return () => observer.disconnect()
  }, [items.length])

  const track = (clientX: number) => {
    const el = rail.current
    if (!el) return
    const x = clientX - el.getBoundingClientRect().left
    pointer.set(x)
    const { centers } = layout.current
    if (!centers.length) return
    let nearest = 0
    for (let i = 1; i < centers.length; i++) {
      if (Math.abs(x - centers[i]) < Math.abs(x - centers[nearest])) nearest = i
    }
    if (nearest === current.current) return
    setGlide(current.current !== null)
    current.current = nearest
    setActive(nearest)
    setText(items[nearest].label)
    setAt(centers[nearest])
    onActive?.(items[nearest].label)
  }

  const release = () => {
    pointer.set(Number.POSITIVE_INFINITY)
    current.current = null
    setActive(null)
    onActive?.(null)
  }

  const span = 1 + (items.length - 1) * (1 - OVERLAP) + 2 * (OVERLAP + MAGNIFICATION / 2)

  return (
    <div className={cn('tool-dock', className)} style={{ '--dock-span': span } as CSSProperties}>
      <div className="tool-dock__inner">
        <span
          aria-hidden="true"
          className="tool-dock__readout"
          data-open={active !== null || undefined}
          data-glide={glide || undefined}
          style={{ '--at': `${at}px` } as CSSProperties}
        >
          {text}
          <i />
        </span>
        <motion.ul
          ref={rail}
          role="list"
          aria-label={label}
          initial="hidden"
          whileInView="shown"
          viewport={{ once: true, amount: .3 }}
          onPointerMove={event => track(event.clientX)}
          onPointerDown={event => track(event.clientX)}
          onPointerLeave={release}
          onPointerUp={event => { if (event.pointerType !== 'mouse') release() }}
          onPointerCancel={release}
          className="tool-dock__rail"
        >
          {items.map((item, index) => (
            <DockTile
              key={item.label}
              item={item}
              index={index}
              count={items.length}
              pointer={pointer}
              layout={layout}
              still={still}
              active={active === index}
            />
          ))}
        </motion.ul>
      </div>
    </div>
  )
}

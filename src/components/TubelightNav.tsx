import { motion, useReducedMotion } from 'framer-motion'
import type { LucideIcon } from 'lucide-react'
import { cn } from '../lib/cn'

export type NavItem = {
  name: string
  href: string
  icon: LucideIcon
}

type Props = {
  items: NavItem[]
  active: string
  onNavigate?: (name: string) => void
  className?: string
}

/**
 * Tubelight navbar — floating pill with a spring lamp that slides between links.
 * Adapted from the shadcn/21st.dev "tubelight-navbar" component for this palette
 * (no next/link, no "use client", CSS-variable tokens).
 */
export function TubelightNav({ items, active, onNavigate, className }: Props) {
  const reduce = useReducedMotion()
  return (
    <div className={cn('fixed left-1/2 top-0 z-50 -translate-x-1/2 pt-6', className)}>
      <nav aria-label="primary" className="flex items-center gap-1 rounded-full border border-line bg-[color-mix(in_srgb,var(--bg)_55%,transparent)] px-1 py-1 shadow-[0_8px_40px_rgba(0,0,0,0.35)] backdrop-blur-xl sm:gap-2">
        {items.map(item => {
          const Icon = item.icon
          const isActive = active === item.name
          return (
            <a
              key={item.name}
              href={item.href}
              aria-label={item.name}
              onClick={() => onNavigate?.(item.name)}
              aria-current={isActive ? 'page' : undefined}
              className={cn(
                'relative cursor-pointer rounded-full px-4 py-2 text-sm font-medium transition-colors sm:px-6',
                'text-[color-mix(in_srgb,var(--text)_70%,transparent)] hover:text-accent-text',
                isActive && 'bg-elev text-accent-text',
              )}
            >
              <span className="relative z-10 hidden md:inline">{item.name}</span>
              <span className="relative z-10 md:hidden">
                <Icon size={18} strokeWidth={2.5} aria-hidden="true" />
              </span>
              {isActive && (
                <motion.span
                  layoutId="lamp"
                  aria-hidden="true"
                  className="absolute inset-0 z-0 w-full rounded-full bg-[color-mix(in_srgb,var(--accent)_16%,transparent)]"
                  initial={false}
                  transition={reduce ? { duration: 0 } : { type: 'spring', stiffness: 300, damping: 30 }}
                >
                  <span className="absolute -top-2 left-1/2 h-1 w-8 -translate-x-1/2 rounded-t-full bg-accent-text">
                    <span className="absolute -left-2 -top-2 h-6 w-12 rounded-full bg-[color-mix(in_srgb,var(--accent-text)_25%,transparent)] blur-md" />
                    <span className="absolute -top-1 h-6 w-8 rounded-full bg-[color-mix(in_srgb,var(--accent-text)_25%,transparent)] blur-md" />
                    <span className="absolute left-2 top-0 h-4 w-4 rounded-full bg-[color-mix(in_srgb,var(--accent-text)_25%,transparent)] blur-sm" />
                  </span>
                </motion.span>
              )}
            </a>
          )
        })}
      </nav>
    </div>
  )
}

// Types for the vanilla-JS Warp Carousel dropped in /public/vendor/warp-carousel.js
// (ported from "Warp Carousel" by Louis Studios, 21st.dev)

export type WarpDetail = 'ring' | 'wave' | 'cross' | 'slider' | 'none'

export type WarpCard = {
  /** two lines max, split with \n */
  title: string
  value: string
  unit?: string
  footer?: string
  detail?: WarpDetail
  numeral?: [string, string]
  accent?: string
  glow?: string
  labels?: string[]
  /** any number of hex colours, spread over a 6x7 grid and smoothed */
  mesh: string[]
}

export type WarpOptions = {
  cards?: WarpCard[]
  autoplay?: boolean
  interval?: number
  background?: string
  font?: string
  ariaLabel?: string
  onChange?: (index: number) => void
}

export type WarpApi = {
  next: () => void
  prev: () => void
  goTo: (index: number) => void
  setBackground: (color: string) => void
  destroy: () => void
}

declare global {
  interface Window {
    WarpCarousel?: (el: HTMLElement, opts?: WarpOptions) => WarpApi | null
  }
}

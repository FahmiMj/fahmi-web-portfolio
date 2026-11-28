import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { ScrollSmoother } from 'gsap/ScrollSmoother'
import { SplitText } from 'gsap/SplitText'
import { useGSAP } from '@gsap/react'

gsap.registerPlugin(ScrollTrigger, ScrollSmoother, SplitText, useGSAP)
gsap.defaults({ ease: 'power3.out', duration: 0.6 })

export { gsap, ScrollTrigger, ScrollSmoother, SplitText, useGSAP }

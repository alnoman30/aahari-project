import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'

gsap.registerPlugin(ScrollTrigger)

// People who ask their device for less motion get a still, fully visible site.
export const reduced =
  typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches

// The opening curtain plays once per browser tab.
const INTRO_KEY = 'aahari_intro_seen'
export const showIntro = !reduced && !sessionStorage.getItem(INTRO_KEY)
const introEnds = showIntro ? performance.now() + 1500 : 0
export const markIntroSeen = () => sessionStorage.setItem(INTRO_KEY, '1')

// Seconds a page should wait so its entrance starts as the curtain lifts.
export const introDelay = () => Math.max(0.05, (introEnds - performance.now()) / 1000)

export function scrollToTop() {
  if (window.__lenis) window.__lenis.scrollTo(0, { immediate: true })
  else window.scrollTo(0, 0)
}

export { gsap, ScrollTrigger }

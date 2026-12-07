import { useLayoutEffect, useRef, useState } from 'react'
import { defaultSettings } from '../config'
import { gsap, markIntroSeen, showIntro } from '../lib/motion'

// Black curtain with the name in gold. Plays once, then lifts off the page.
export default function Preloader() {
  const [gone, setGone] = useState(!showIntro)
  const panel = useRef(null)
  const word = useRef(null)
  const rule = useRef(null)

  useLayoutEffect(() => {
    if (!showIntro) return
    markIntroSeen()
    const tl = gsap.timeline({ onComplete: () => setGone(true) })
    tl.from(word.current, { yPercent: 115, duration: 0.85, ease: 'expo.out' })
      .from(rule.current, { scaleX: 0, duration: 0.7, ease: 'expo.out' }, '-=0.5')
      .to([word.current, rule.current], { opacity: 0, duration: 0.3 }, '+=0.2')
      .to(panel.current, { yPercent: -100, duration: 0.9, ease: 'expo.inOut' }, '-=0.1')
    return () => tl.kill()
  }, [])

  if (gone) return null
  return (
    <div ref={panel} className="fixed inset-0 z-[100] flex flex-col items-center justify-center bg-black" aria-hidden="true">
      <div className="overflow-hidden px-4 py-3">
        <div ref={word} className="font-display text-[clamp(3.5rem,11vw,8rem)] italic leading-none text-gold">
          {defaultSettings.site_name}
        </div>
      </div>
      <div ref={rule} className="mt-4 h-px w-40 bg-gold/60" />
    </div>
  )
}

import { Fragment, useLayoutEffect, useRef } from 'react'
import { gsap, introDelay, reduced } from '../lib/motion'
import { Img } from './ui'

// Headline whose words rise out from behind a mask, one after another.
export function MaskText({ as: Tag = 'h2', text = '', className = '', delay = 0, immediate = false, intro = false, stagger = 0.055 }) {
  const ref = useRef(null)

  useLayoutEffect(() => {
    if (reduced) return
    const ctx = gsap.context(() => {
      gsap.from(ref.current.querySelectorAll('[data-word]'), {
        yPercent: 118,
        duration: 1.15,
        ease: 'expo.out',
        stagger,
        // `intro` waits for the opening curtain on the very first page load.
        delay: intro ? introDelay() + delay : delay,
        scrollTrigger: immediate ? undefined : { trigger: ref.current, start: 'top 88%', once: true },
      })
    })
    return () => ctx.revert()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [text])

  return (
    <Tag ref={ref} className={className} aria-label={text}>
      {String(text).split(' ').map((word, i) => (
        <Fragment key={i}>
          <span aria-hidden="true" className="-mb-[0.16em] inline-block overflow-hidden px-[0.04em] pb-[0.16em] align-bottom">
            <span data-word className="inline-block will-change-transform">{word}</span>
          </span>{' '}
        </Fragment>
      ))}
    </Tag>
  )
}

// Photo that is uncovered from the bottom and drifts slightly while scrolling.
export function ClipImage({ src, alt = '', className = '', delay = 0 }) {
  const wrap = useRef(null)
  const inner = useRef(null)

  useLayoutEffect(() => {
    if (reduced) return
    const ctx = gsap.context(() => {
      gsap.fromTo(
        wrap.current,
        { clipPath: 'inset(100% 0% 0% 0%)' },
        { clipPath: 'inset(0% 0% 0% 0%)', duration: 1.5, delay, ease: 'expo.inOut', scrollTrigger: { trigger: wrap.current, start: 'top 88%', once: true } },
      )
      gsap.fromTo(
        inner.current,
        { yPercent: -7 },
        { yPercent: 7, ease: 'none', scrollTrigger: { trigger: wrap.current, start: 'top bottom', end: 'bottom top', scrub: true } },
      )
    })
    return () => ctx.revert()
  }, [delay])

  return (
    <div ref={wrap} className={`overflow-hidden ${className}`}>
      <div ref={inner} className="-my-[8%] h-[116%] w-full">
        <Img src={src} alt={alt} className="h-full w-full object-cover" />
      </div>
    </div>
  )
}

// Paragraph that "inks in" word by word as it is scrolled through.
export function ScrubWords({ text = '', className = '' }) {
  const ref = useRef(null)

  useLayoutEffect(() => {
    if (reduced) return
    const ctx = gsap.context(() => {
      gsap.fromTo(
        ref.current.querySelectorAll('[data-word]'),
        { opacity: 0.2 },
        { opacity: 1, stagger: 0.1, ease: 'none', scrollTrigger: { trigger: ref.current, start: 'top 82%', end: 'bottom 55%', scrub: true } },
      )
    })
    return () => ctx.revert()
  }, [text])

  return (
    <p ref={ref} className={className} aria-label={text}>
      {String(text).split(' ').map((word, i) => (
        <Fragment key={i}>
          <span aria-hidden="true" data-word>{word}</span>{' '}
        </Fragment>
      ))}
    </p>
  )
}

// Number that counts up the first time it is seen.
export function CountUp({ value, decimals = 0, suffix = '' }) {
  const ref = useRef(null)
  const format = (n) => Number(n).toFixed(decimals) + suffix

  useLayoutEffect(() => {
    if (reduced) return
    const state = { n: 0 }
    const ctx = gsap.context(() => {
      gsap.to(state, {
        n: value,
        duration: 1.6,
        ease: 'power2.out',
        onUpdate: () => ref.current && (ref.current.textContent = format(state.n)),
        scrollTrigger: { trigger: ref.current, start: 'top 92%', once: true },
      })
    })
    return () => ctx.revert()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [value])

  return <span ref={ref}>{format(reduced ? value : 0)}</span>
}

import { useLayoutEffect, useRef } from 'react'
import { Link } from 'react-router-dom'
import { useSettings } from '../context/SettingsContext'
import { gsap, reduced } from '../lib/motion'

export default function Footer() {
  const { settings } = useSettings()
  const root = useRef(null)
  const word = useRef(null)

  // The wordmark rises into place as the footer comes into view.
  useLayoutEffect(() => {
    if (reduced) return
    const ctx = gsap.context(() => {
      gsap.from(word.current, {
        yPercent: 55,
        ease: 'none',
        scrollTrigger: { trigger: root.current, start: 'top bottom', end: 'bottom bottom', scrub: true },
      })
    })
    return () => ctx.revert()
  }, [])

  const col = 'space-y-2.5 text-base text-white/65'
  const head = 'mb-4 text-sm font-medium tracking-wide text-gold'
  const link = 'link-line pb-0.5 hover:text-white'

  return (
    <footer ref={root} className="overflow-hidden bg-black text-white">
      <div className="wrap grid gap-12 pb-12 pt-20 sm:grid-cols-2 lg:grid-cols-4">
        <p className="font-display text-3xl italic leading-tight">{settings.tagline}</p>
        <div>
          <h4 className={head}>Order</h4>
          <ul className={col}>
            <li><Link to="/menu" className={link}>Menu</Link></li>
            <li><Link to="/track" className={link}>Track an order</Link></li>
            <li><Link to="/orders" className={link}>My orders</Link></li>
            <li><Link to="/reservation" className={link}>Book a table</Link></li>
          </ul>
        </div>
        <div>
          <h4 className={head}>Find us</h4>
          <ul className={col}>
            <li>{settings.address}</li>
            <li>{settings.opening_hours}</li>
          </ul>
        </div>
        <div>
          <h4 className={head}>Talk to us</h4>
          <ul className={col}>
            <li><a href={`tel:${settings.phone}`} className={link}>{settings.phone}</a></li>
            <li><a href={`mailto:${settings.email}`} className={link}>{settings.email}</a></li>
            {settings.facebook && <li><a href={settings.facebook} target="_blank" rel="noreferrer" className={link}>Facebook</a></li>}
            {settings.instagram && <li><a href={settings.instagram} target="_blank" rel="noreferrer" className={link}>Instagram</a></li>}
          </ul>
        </div>
      </div>

      <div className="border-t border-white/15" aria-hidden="true">
        <div ref={word} className="select-none whitespace-nowrap text-center font-display text-[clamp(5rem,25vw,24rem)] leading-[1.05] text-gold">
          {settings.site_name}
        </div>
      </div>

      <div className="border-t border-white/15">
        <div className="wrap flex flex-wrap items-center justify-between gap-2 py-5 text-sm text-white/55">
          <span>© {new Date().getFullYear()} {settings.site_name}</span>
          <span>{settings.opening_hours}</span>
        </div>
      </div>
    </footer>
  )
}

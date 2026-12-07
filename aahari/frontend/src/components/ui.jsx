import { useEffect, useState } from 'react'
import { Loader2, Star, UtensilsCrossed, X } from 'lucide-react'
import { STATUS_LABEL, STATUS_STYLE } from '../utils/format'
import { MaskText } from './motion'

export function Loader({ className = 'py-24' }) {
  return (
    <div className={`flex items-center justify-center text-muted ${className}`}>
      <Loader2 className="h-6 w-6 animate-spin" />
    </div>
  )
}

// Image that swaps to a neutral tile when the file is missing or fails to load.
export function Img({ src, alt = '', className = '' }) {
  const [bad, setBad] = useState(false)
  useEffect(() => {
    setBad(false)
  }, [src])
  if (!src || bad) {
    return (
      <div className={`flex items-center justify-center bg-soft text-muted/40 ${className}`}>
        <UtensilsCrossed className="h-1/5 max-h-8 min-h-4 w-auto" />
      </div>
    )
  }
  return <img src={src} alt={alt} loading="lazy" onError={() => setBad(true)} className={className} />
}

export function Stars({ value = 0, size = 14, onChange }) {
  return (
    <div className="flex items-center gap-0.5">
      {[1, 2, 3, 4, 5].map((n) => (
        <button
          key={n}
          type="button"
          disabled={!onChange}
          onClick={() => onChange?.(n)}
          className={onChange ? 'cursor-pointer' : 'cursor-default'}
          aria-label={`${n} star`}
        >
          <Star
            style={{ width: size, height: size }}
            className={n <= Math.round(value) ? 'fill-gold text-gold' : 'fill-line text-line'}
          />
        </button>
      ))}
    </div>
  )
}

export function Badge({ status, children }) {
  return (
    <span
      className={`inline-flex items-center px-2.5 py-1 text-xs font-semibold capitalize ${
        STATUS_STYLE[status] || 'bg-soft text-muted'
      }`}
    >
      {children || STATUS_LABEL[status] || status}
    </span>
  )
}

export function SectionTitle({ title, text, center = false, action, light = false }) {
  return (
    <div className={`mb-12 flex flex-wrap items-end justify-between gap-6 lg:mb-16 ${center ? 'justify-center text-center' : ''}`}>
      <div className={center ? 'mx-auto max-w-3xl' : 'max-w-3xl'}>
        <MaskText text={title} className="text-[clamp(2.4rem,5.2vw,4.75rem)] leading-[1.02]" />
        {text && <p className={`mt-5 max-w-xl text-lg ${light ? 'text-white/70' : 'text-muted'} ${center ? 'mx-auto' : ''}`}>{text}</p>}
      </div>
      {action}
    </div>
  )
}

export function Empty({ icon: Icon = UtensilsCrossed, title, text, action }) {
  return (
    <div className="card flex flex-col items-center px-6 py-20 text-center">
      <div className="mb-5 flex h-14 w-14 items-center justify-center rounded-full bg-soft text-muted">
        <Icon className="h-6 w-6" />
      </div>
      <h3 className="text-3xl">{title}</h3>
      {text && <p className="mt-2 max-w-sm text-sm text-muted">{text}</p>}
      {action && <div className="mt-7">{action}</div>}
    </div>
  )
}

export function Modal({ title, onClose, children, wide = false }) {
  useEffect(() => {
    const onKey = (e) => e.key === 'Escape' && onClose()
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [onClose])

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/40 p-0 sm:items-center sm:p-4" onMouseDown={onClose}>
      <div
        data-lenis-prevent
        className={`max-h-[92vh] w-full overflow-y-auto bg-white ${wide ? 'sm:max-w-3xl' : 'sm:max-w-lg'}`}
        onMouseDown={(e) => e.stopPropagation()}
      >
        <div className="sticky top-0 z-10 flex items-center justify-between border-b border-line bg-white px-6 py-4">
          <h3 className="text-2xl">{title}</h3>
          <button onClick={onClose} className="cursor-pointer p-2 text-muted hover:bg-soft" aria-label="Close">
            <X className="h-5 w-5" />
          </button>
        </div>
        <div className="p-6">{children}</div>
      </div>
    </div>
  )
}

export function PageHeader({ title, text }) {
  return (
    <div className="border-b border-line">
      <div className="wrap pb-12 pt-14 lg:pb-16 lg:pt-20">
        <MaskText as="h1" immediate intro text={title} className="text-[clamp(3rem,8vw,7rem)] leading-[0.98]" />
        {text && <p className="mt-5 max-w-xl text-lg text-muted">{text}</p>}
      </div>
    </div>
  )
}

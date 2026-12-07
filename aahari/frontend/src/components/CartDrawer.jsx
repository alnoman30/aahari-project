import { useEffect } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { Minus, Plus, X } from 'lucide-react'
import { useCart } from '../context/CartContext'
import { money } from '../utils/format'
import { Img } from './ui'

// Cart panel that slides in from the right whenever a dish is added.
export default function CartDrawer() {
  const { items, open, setOpen, setQty, remove, subtotal, count } = useCart()
  const { pathname } = useLocation()

  useEffect(() => {
    setOpen(false)
  }, [pathname, setOpen])

  useEffect(() => {
    if (!open) return
    const onKey = (e) => e.key === 'Escape' && setOpen(false)
    window.addEventListener('keydown', onKey)
    window.__lenis?.stop()
    return () => {
      window.removeEventListener('keydown', onKey)
      window.__lenis?.start()
    }
  }, [open, setOpen])

  return (
    <div className={`fixed inset-0 z-[60] ${open ? '' : 'pointer-events-none'}`} aria-hidden={!open}>
      <div
        onClick={() => setOpen(false)}
        className={`absolute inset-0 bg-black/45 transition-opacity duration-500 ${open ? 'opacity-100' : 'opacity-0'}`}
      />
      <aside
        role="dialog"
        aria-label="Your cart"
        className={`absolute inset-y-0 right-0 flex w-full max-w-[440px] flex-col bg-white transition-transform duration-[650ms] ease-[cubic-bezier(0.16,1,0.3,1)] ${
          open ? 'translate-x-0' : 'translate-x-full'
        }`}
      >
        <div className="flex items-center justify-between border-b border-line px-6 py-5">
          <h3 className="text-3xl">Your cart <span className="font-sans text-base font-medium tracking-normal text-muted">({count})</span></h3>
          <button onClick={() => setOpen(false)} className="flex h-10 w-10 cursor-pointer items-center justify-center border border-line hover:border-ink" aria-label="Close cart" tabIndex={open ? 0 : -1}>
            <X className="h-4 w-4" />
          </button>
        </div>

        {items.length === 0 ? (
          <div className="flex flex-1 flex-col items-center justify-center px-8 text-center">
            <p className="font-display text-3xl">Nothing here yet</p>
            <p className="mt-2 text-sm text-muted">Pick a dish from the menu and it will land here.</p>
            <Link to="/menu" className="btn btn-primary mt-6" tabIndex={open ? 0 : -1}>Open the menu</Link>
          </div>
        ) : (
          <>
            <ul data-lenis-prevent className="flex-1 divide-y divide-line overflow-y-auto px-6">
              {items.map((i) => (
                <li key={i.id} className="flex items-center gap-4 py-5">
                  <Img src={i.image} alt={i.name} className="h-24 w-20 shrink-0 object-cover" />
                  <div className="min-w-0 flex-1">
                    <p className="truncate font-display text-xl">{i.name}</p>
                    <p className="text-sm text-muted">{money(i.price)}</p>
                    <div className="mt-2 flex items-center gap-3">
                      <div className="inline-flex items-center border border-line">
                        <button onClick={() => setQty(i.id, i.quantity - 1)} className="flex h-8 w-8 cursor-pointer items-center justify-center" aria-label="Less" tabIndex={open ? 0 : -1}><Minus className="h-3 w-3" /></button>
                        <span className="w-6 text-center text-sm font-semibold">{i.quantity}</span>
                        <button onClick={() => setQty(i.id, i.quantity + 1)} className="flex h-8 w-8 cursor-pointer items-center justify-center" aria-label="More" tabIndex={open ? 0 : -1}><Plus className="h-3 w-3" /></button>
                      </div>
                      <button onClick={() => remove(i.id)} className="link-line cursor-pointer text-xs text-muted hover:text-ink" tabIndex={open ? 0 : -1}>Remove</button>
                    </div>
                  </div>
                  <p className="font-semibold">{money(i.price * i.quantity)}</p>
                </li>
              ))}
            </ul>
            <div className="border-t border-line px-6 py-6">
              <div className="mb-1 flex items-baseline justify-between">
                <span className="text-sm text-muted">Subtotal</span>
                <span className="font-display text-3xl">{money(subtotal)}</span>
              </div>
              <p className="mb-5 text-xs text-muted">Delivery and VAT are added at checkout.</p>
              <div className="grid grid-cols-2 gap-3">
                <Link to="/cart" className="btn btn-outline" tabIndex={open ? 0 : -1}>View cart</Link>
                <Link to="/checkout" className="btn btn-primary" tabIndex={open ? 0 : -1}>Checkout</Link>
              </div>
            </div>
          </>
        )}
      </aside>
    </div>
  )
}

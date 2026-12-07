import { createContext, useContext, useEffect, useMemo, useState } from 'react'
import { unitPrice } from '../utils/pricing'

const CartContext = createContext(null)
export const useCart = () => useContext(CartContext)

const KEY = 'rms_cart'
const read = () => {
  try {
    return JSON.parse(localStorage.getItem(KEY)) || { items: [], coupon: null }
  } catch {
    return { items: [], coupon: null }
  }
}

export function CartProvider({ children }) {
  const [state, setState] = useState(read)
  const [open, setOpen] = useState(false) // the slide-in cart panel

  useEffect(() => {
    localStorage.setItem(KEY, JSON.stringify(state))
  }, [state])

  const value = useMemo(() => {
    const { items, coupon } = state
    return {
      items,
      coupon,
      open,
      setOpen,
      count: items.reduce((s, i) => s + i.quantity, 0),
      subtotal: items.reduce((s, i) => s + i.price * i.quantity, 0),
      // Adding a dish opens the cart panel so the customer sees what changed.
      add(product, quantity = 1, { reveal = true } = {}) {
        setState((s) => {
          const found = s.items.find((i) => i.id === product.id)
          const items = found
            ? s.items.map((i) => (i.id === product.id ? { ...i, quantity: i.quantity + quantity } : i))
            : [...s.items, { id: product.id, name: product.name, price: unitPrice(product), image: product.image, quantity }]
          return { ...s, items }
        })
        if (reveal) setOpen(true)
      },
      setQty(id, quantity) {
        setState((s) => ({
          ...s,
          items: s.items.map((i) => (i.id === id ? { ...i, quantity: Math.max(1, quantity) } : i)),
        }))
      },
      remove(id) {
        setState((s) => ({ ...s, items: s.items.filter((i) => i.id !== id) }))
      },
      setCoupon(coupon) {
        setState((s) => ({ ...s, coupon }))
      },
      clear() {
        setState({ items: [], coupon: null })
      },
    }
  }, [state, open])

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>
}

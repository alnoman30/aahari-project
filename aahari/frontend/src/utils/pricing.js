const round = (n) => Math.round(Number(n) * 100) / 100

// The price a customer actually pays for one unit of a product.
export const unitPrice = (p) =>
  Number(p.discount_price) > 0 ? Number(p.discount_price) : Number(p.price)

// items: [{ price, quantity }], charges: [{ name, type, amount, is_active }]
// coupon: { type: 'percent' | 'fixed', value, min_order } or null
export function calcTotals(items, charges = [], coupon = null) {
  const subtotal = items.reduce((s, i) => s + Number(i.price) * Number(i.quantity), 0)

  let discount = 0
  if (coupon && subtotal >= Number(coupon.min_order || 0)) {
    discount =
      coupon.type === 'percent' ? (subtotal * Number(coupon.value)) / 100 : Number(coupon.value)
  }
  discount = Math.min(discount, subtotal)

  const lines = charges
    .filter((c) => c.is_active)
    .map((c) => ({
      name: c.name,
      amount: round(
        c.type === 'percent' ? ((subtotal - discount) * Number(c.amount)) / 100 : Number(c.amount),
      ),
    }))
  const charges_total = lines.reduce((s, l) => s + l.amount, 0)

  return {
    subtotal: round(subtotal),
    discount: round(discount),
    lines,
    charges_total: round(charges_total),
    total: round(subtotal - discount + charges_total),
  }
}

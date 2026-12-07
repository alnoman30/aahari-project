import { CURRENCY } from '../config'

export const money = (n) =>
  CURRENCY + Number(n || 0).toLocaleString('en-US', { maximumFractionDigits: 2 })

export const formatDate = (d) =>
  d
    ? new Date(d).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' })
    : ''

export const formatDateTime = (d) =>
  d
    ? new Date(d).toLocaleString('en-GB', {
        day: 'numeric',
        month: 'short',
        hour: 'numeric',
        minute: '2-digit',
        hour12: true,
      })
    : ''

// Order steps in the order a customer sees them.
export const ORDER_STEPS = ['pending', 'confirmed', 'preparing', 'out_for_delivery', 'delivered']

export const STATUS_LABEL = {
  pending: 'Pending',
  confirmed: 'Confirmed',
  preparing: 'Preparing',
  out_for_delivery: 'Out for delivery',
  delivered: 'Delivered',
  cancelled: 'Cancelled',
}

export const STATUS_STYLE = {
  pending: 'bg-amber-50 text-amber-700',
  confirmed: 'bg-sky-50 text-sky-700',
  preparing: 'bg-violet-50 text-violet-700',
  out_for_delivery: 'bg-indigo-50 text-indigo-700',
  delivered: 'bg-emerald-50 text-emerald-700',
  cancelled: 'bg-red-50 text-red-700',
  paid: 'bg-emerald-50 text-emerald-700',
  unpaid: 'bg-amber-50 text-amber-700',
}

export const PAYMENT_LABEL = {
  cod: 'Cash on delivery',
  bkash: 'bKash',
  card: 'Card / Online (SSLCommerz)',
}

// DEMO backend. It answers the exact same routes the Laravel API exposes,
// but keeps everything in the browser's localStorage.
import { seed } from './seed'
import { calcTotals, unitPrice } from '../utils/pricing'

const KEY = 'rms_demo_db_v4'

function load() {
  try {
    const raw = localStorage.getItem(KEY)
    if (raw) return JSON.parse(raw)
  } catch {
    /* fall through to a fresh seed */
  }
  const db = seed()
  save(db)
  return db
}
const save = (db) => localStorage.setItem(KEY, JSON.stringify(db))

export function resetDemo() {
  localStorage.removeItem(KEY)
}

function fail(status, message) {
  const e = new Error(message)
  e.status = status
  throw e
}
const nextId = (rows) => rows.reduce((m, r) => Math.max(m, r.id), 0) + 1
const now = () => new Date().toISOString()
const num = (v) => Number(v)

const publicUser = (user) => {
  if (!user) return null
  const { password, ...rest } = user
  return rest
}

function decorateProduct(db, p) {
  const reviews = db.reviews.filter((r) => r.product_id === p.id)
  const avg = reviews.length ? reviews.reduce((s, r) => s + r.rating, 0) / reviews.length : 0
  return {
    ...p,
    category: db.categories.find((c) => c.id === num(p.category_id)) || null,
    rating_avg: Math.round(avg * 10) / 10,
    rating_count: reviews.length,
  }
}

function decorateOrder(db, o) {
  const d = db.users.find((x) => x.id === num(o.delivery_man_id))
  return { ...o, delivery_man: d ? { id: d.id, name: d.name, phone: d.phone } : null }
}

function findCoupon(db, code, subtotal) {
  const c = db.coupons.find((x) => x.code.toLowerCase() === String(code || '').trim().toLowerCase())
  if (!c || !c.is_active) fail(422, 'This coupon code is not valid.')
  if (c.expires_at && new Date(c.expires_at) < new Date(new Date().toDateString()))
    fail(422, 'This coupon has expired.')
  if (subtotal < num(c.min_order || 0))
    fail(422, `This coupon needs a minimum order of ${c.min_order}.`)
  return c
}

const CRUD = ['products', 'categories', 'chefs', 'coupons', 'charges', 'banners', 'users']

function handle(db, method, path, body, query, token) {
  const me = token ? db.users.find((x) => 'demo-' + x.id === token) : null
  const auth = () => me || fail(401, 'Please log in first.')
  const admin = () => (auth().role === 'admin' ? me : fail(403, 'Only an admin can do this.'))
  let m
  const is = (mth, re) => method === mth && (m = path.match(re))

  // ---------- Auth ----------
  if (is('post', /^\/auth\/register$/)) {
    if (!body.name || !body.email || !body.password) fail(422, 'Name, email and password are required.')
    if (String(body.password).length < 6) fail(422, 'Password must be at least 6 characters.')
    if (db.users.some((x) => x.email.toLowerCase() === body.email.toLowerCase()))
      fail(422, 'An account with this email already exists.')
    const user = { id: nextId(db.users), name: body.name, email: body.email, password: body.password, phone: body.phone || '', address: '', role: 'customer', created_at: now() }
    db.users.push(user)
    return { token: 'demo-' + user.id, user: publicUser(user) }
  }
  if (is('post', /^\/auth\/login$/)) {
    const user = db.users.find((x) => x.email.toLowerCase() === String(body.email || '').toLowerCase() && x.password === body.password)
    if (!user) fail(422, 'Email or password is incorrect.')
    return { token: 'demo-' + user.id, user: publicUser(user) }
  }
  if (is('post', /^\/auth\/logout$/)) return { message: 'Logged out' }
  if (is('get', /^\/auth\/me$/)) return publicUser(auth())
  if (is('put', /^\/auth\/profile$/)) {
    const user = auth()
    user.name = body.name ?? user.name
    user.phone = body.phone ?? user.phone
    user.address = body.address ?? user.address
    if (body.password) {
      if (String(body.password).length < 6) fail(422, 'Password must be at least 6 characters.')
      user.password = body.password
    }
    return publicUser(user)
  }

  // ---------- Public content ----------
  if (is('get', /^\/settings$/)) return { ...db.settings, online_payment: true }
  if (is('get', /^\/banners$/)) return db.banners.filter((b) => b.is_active)
  if (is('get', /^\/categories$/)) return db.categories
  if (is('get', /^\/chefs$/)) return db.chefs
  if (is('get', /^\/charges$/)) return db.charges.filter((c) => c.is_active)

  if (is('get', /^\/products$/)) {
    let list = db.products.filter((p) => p.is_available).map((p) => decorateProduct(db, p))
    if (query.category) list = list.filter((p) => num(p.category_id) === num(query.category))
    if (query.featured) list = list.filter((p) => p.is_featured)
    if (query.search) {
      const s = String(query.search).toLowerCase()
      list = list.filter((p) => p.name.toLowerCase().includes(s) || (p.description || '').toLowerCase().includes(s))
    }
    const sorters = {
      price_asc: (a, b) => unitPrice(a) - unitPrice(b),
      price_desc: (a, b) => unitPrice(b) - unitPrice(a),
      rating: (a, b) => b.rating_avg - a.rating_avg || b.rating_count - a.rating_count,
      latest: (a, b) => new Date(b.created_at) - new Date(a.created_at),
    }
    list.sort(sorters[query.sort] || sorters.latest)
    if (query.limit) list = list.slice(0, num(query.limit))
    return list
  }
  if (is('get', /^\/products\/(\d+)$/)) {
    const p = db.products.find((x) => x.id === num(m[1])) || fail(404, 'Dish not found.')
    const reviews = db.reviews.filter((r) => r.product_id === p.id).sort((a, b) => new Date(b.created_at) - new Date(a.created_at))
    return { ...decorateProduct(db, p), reviews }
  }
  if (is('post', /^\/products\/(\d+)\/reviews$/)) {
    const user = auth()
    const product_id = num(m[1])
    const rating = Math.min(5, Math.max(1, num(body.rating) || 0))
    if (!rating) fail(422, 'Please choose a rating.')
    const existing = db.reviews.find((r) => r.product_id === product_id && r.user_id === user.id)
    if (existing) Object.assign(existing, { rating, comment: body.comment || '', created_at: now() })
    else db.reviews.push({ id: nextId(db.reviews), product_id, user_id: user.id, user_name: user.name, rating, comment: body.comment || '', created_at: now() })
    return { message: 'Thanks for your review.' }
  }

  // ---------- Coupons ----------
  if (is('post', /^\/coupons\/apply$/)) {
    const c = findCoupon(db, body.code, num(body.subtotal))
    return { code: c.code, type: c.type, value: c.value, min_order: c.min_order }
  }

  // ---------- Orders ----------
  if (is('post', /^\/orders$/)) {
    const user = auth()
    if (!body.customer_name || !body.phone || !body.address) fail(422, 'Name, phone and address are required.')
    if (!body.items?.length) fail(422, 'Your cart is empty.')
    const items = body.items.map((i) => {
      const p = db.products.find((x) => x.id === num(i.product_id))
      if (!p || !p.is_available) fail(422, 'One of the dishes in your cart is no longer available.')
      return { product_id: p.id, name: p.name, price: unitPrice(p), quantity: Math.max(1, num(i.quantity)), image: p.image }
    })
    const subtotal = items.reduce((s, i) => s + i.price * i.quantity, 0)
    const coupon = body.coupon_code ? findCoupon(db, body.coupon_code, subtotal) : null
    const t = calcTotals(items, db.charges, coupon)
    const online = body.payment_method !== 'cod'
    const order = {
      id: nextId(db.orders),
      order_number: 'ORD-' + String(Date.now()).slice(-6),
      user_id: user.id,
      customer_name: body.customer_name, phone: body.phone, address: body.address, note: body.note || '',
      items, subtotal: t.subtotal, discount: t.discount, coupon_code: coupon?.code || null,
      charge_lines: t.lines, charges_total: t.charges_total, total: t.total,
      payment_method: body.payment_method || 'cod',
      payment_status: online ? 'paid' : 'unpaid', // demo: online payment is simulated
      status: 'pending', delivery_man_id: null, location_note: '', created_at: now(),
    }
    db.orders.push(order)
    return decorateOrder(db, order)
  }
  if (is('get', /^\/orders$/)) {
    const user = auth()
    return db.orders.filter((o) => o.user_id === user.id).sort((a, b) => b.id - a.id).map((o) => decorateOrder(db, o))
  }
  if (is('get', /^\/orders\/track\/(.+)$/)) {
    const code = decodeURIComponent(m[1]).trim().toLowerCase()
    const o = db.orders.find((x) => x.order_number.toLowerCase() === code) || fail(404, 'No order found with this number.')
    const d = decorateOrder(db, o)
    return { order_number: d.order_number, status: d.status, total: d.total, payment_method: d.payment_method, payment_status: d.payment_status, items: d.items, delivery_man: d.delivery_man, location_note: d.location_note, created_at: d.created_at }
  }
  if (is('get', /^\/orders\/(\d+)$/)) {
    const user = auth()
    const o = db.orders.find((x) => x.id === num(m[1]) && x.user_id === user.id) || fail(404, 'Order not found.')
    return decorateOrder(db, o)
  }
  if (is('post', /^\/orders\/(\d+)\/cancel$/)) {
    const user = auth()
    const o = db.orders.find((x) => x.id === num(m[1]) && x.user_id === user.id) || fail(404, 'Order not found.')
    if (o.status !== 'pending') fail(422, 'This order is already being prepared and cannot be cancelled.')
    o.status = 'cancelled'
    return decorateOrder(db, o)
  }

  // ---------- Reservations ----------
  if (is('post', /^\/reservations$/)) {
    if (!body.name || !body.phone || !body.date || !body.time) fail(422, 'Name, phone, date and time are required.')
    const r = { id: nextId(db.reservations), user_id: me?.id || null, name: body.name, email: body.email || '', phone: body.phone, date: body.date, time: body.time, guests: num(body.guests) || 2, message: body.message || '', status: 'pending', created_at: now() }
    db.reservations.push(r)
    return r
  }
  if (is('get', /^\/reservations$/)) {
    const user = auth()
    return db.reservations.filter((r) => r.user_id === user.id).sort((a, b) => b.id - a.id)
  }

  // ---------- Admin ----------
  if (path.startsWith('/admin')) admin()

  if (is('get', /^\/admin\/stats$/)) {
    const live = db.orders.filter((o) => o.status !== 'cancelled')
    const days = [...Array(7)].map((_, i) => {
      const d = new Date(Date.now() - (6 - i) * 86400000)
      const key = d.toDateString()
      return {
        date: d.toISOString().slice(0, 10),
        total: live.filter((o) => new Date(o.created_at).toDateString() === key).reduce((s, o) => s + o.total, 0),
      }
    })
    return {
      total_orders: db.orders.length,
      pending_orders: db.orders.filter((o) => o.status === 'pending').length,
      revenue: live.reduce((s, o) => s + o.total, 0),
      customers: db.users.filter((x) => x.role === 'customer').length,
      products: db.products.length,
      pending_reservations: db.reservations.filter((r) => r.status === 'pending').length,
      sales_by_day: days,
      recent_orders: [...db.orders].sort((a, b) => b.id - a.id).slice(0, 6).map((o) => decorateOrder(db, o)),
    }
  }

  if (is('get', /^\/admin\/orders$/)) {
    let list = [...db.orders].sort((a, b) => b.id - a.id)
    if (query.status) list = list.filter((o) => o.status === query.status)
    return list.map((o) => decorateOrder(db, o))
  }
  if (is('get', /^\/admin\/orders\/(\d+)$/)) {
    return decorateOrder(db, db.orders.find((x) => x.id === num(m[1])) || fail(404, 'Order not found.'))
  }
  if (is('put', /^\/admin\/orders\/(\d+)$/)) {
    const o = db.orders.find((x) => x.id === num(m[1])) || fail(404, 'Order not found.')
    for (const k of ['status', 'payment_status', 'location_note']) if (body[k] !== undefined) o[k] = body[k]
    if (body.delivery_man_id !== undefined) o.delivery_man_id = body.delivery_man_id ? num(body.delivery_man_id) : null
    if (o.status === 'delivered') o.payment_status = 'paid'
    return decorateOrder(db, o)
  }

  if (is('get', /^\/admin\/reservations$/)) return [...db.reservations].sort((a, b) => b.id - a.id)
  if (is('put', /^\/admin\/reservations\/(\d+)$/)) {
    const r = db.reservations.find((x) => x.id === num(m[1])) || fail(404, 'Reservation not found.')
    r.status = body.status
    return r
  }
  if (is('delete', /^\/admin\/reservations\/(\d+)$/)) {
    db.reservations = db.reservations.filter((x) => x.id !== num(m[1]))
    return { message: 'Deleted' }
  }

  if (is('put', /^\/admin\/settings$/)) {
    db.settings = { ...db.settings, ...body }
    return { ...db.settings, online_payment: true }
  }

  // Generic create / read / update / delete for simple admin lists.
  if ((m = path.match(/^\/admin\/([a-z]+)(?:\/(\d+))?$/)) && CRUD.includes(m[1])) {
    const name = m[1]
    const id = m[2] ? num(m[2]) : null
    const out = (row) => (name === 'users' ? publicUser(row) : name === 'products' ? decorateProduct(db, row) : row)

    if (method === 'get' && !id) {
      let list = [...db[name]].sort((a, b) => b.id - a.id)
      if (name === 'users') {
        if (query.role === 'staff') list = list.filter((x) => x.role !== 'customer')
        else if (query.role) list = list.filter((x) => x.role === query.role)
      }
      return list.map(out)
    }
    if (method === 'post' && !id) {
      if (name === 'users') {
        if (!body.email || !body.password) fail(422, 'Email and password are required.')
        if (db.users.some((x) => x.email.toLowerCase() === body.email.toLowerCase())) fail(422, 'This email is already in use.')
      }
      const row = { ...body, id: nextId(db[name]), created_at: now() }
      db[name].push(row)
      return out(row)
    }
    const row = db[name].find((x) => x.id === id) || fail(404, 'Not found.')
    if (method === 'put') {
      const patch = { ...body }
      if (name === 'users' && !patch.password) delete patch.password
      Object.assign(row, patch, { id })
      return out(row)
    }
    if (method === 'delete') {
      if (name === 'users' && row.id === me.id) fail(422, 'You cannot delete your own account.')
      db[name] = db[name].filter((x) => x.id !== id)
      return { message: 'Deleted' }
    }
  }

  fail(404, `Demo API: route not found (${method.toUpperCase()} ${path})`)
}

export function mockRequest(method, url, data, params, token) {
  return new Promise((resolve, reject) => {
    setTimeout(() => {
      try {
        const db = load()
        const result = handle(db, method, url, data || {}, params || {}, token)
        if (method !== 'get') save(db)
        // Clone so pages can never mutate the stored data by accident.
        resolve(JSON.parse(JSON.stringify(result)))
      } catch (e) {
        reject(e)
      }
    }, 180)
  })
}

import { defaultSettings } from '../config'

const u = (id, w = 800) => `https://images.unsplash.com/${id}?auto=format&fit=crop&w=${w}&q=70`
const daysAgo = (n) => new Date(Date.now() - n * 86400000).toISOString()

// Sample data for DEMO mode. The Laravel backend ships with the same data
// in its database seeder, so the site looks identical after going live.
export function seed() {
  const categories = [
    { id: 1, name: 'Burgers', image: u('photo-1568901346375-23c9450c58cd', 400) },
    { id: 2, name: 'Pizza', image: u('photo-1565299624946-b28f40a0ae38', 400) },
    { id: 3, name: 'Rice & Biryani', image: u('photo-1504674900247-0877df9cc836', 400) },
    { id: 4, name: 'Pasta', image: u('photo-1563379926898-05f4575a45d8', 400) },
    { id: 5, name: 'Salads', image: u('photo-1512621776951-a57141f2eefd', 400) },
    { id: 6, name: 'Desserts', image: u('photo-1565958011703-44f9829ba187', 400) },
    { id: 7, name: 'Drinks', image: u('photo-1544145945-f90425340c7e', 400) },
  ]

  const P = (id, category_id, name, price, discount_price, image, description, is_featured = false) => ({
    id,
    category_id,
    name,
    price,
    discount_price,
    image: u(image),
    description,
    is_featured,
    is_available: true,
    created_at: daysAgo(30 - id),
  })

  const products = [
    P(1, 1, 'Classic Beef Burger', 320, null, 'photo-1568901346375-23c9450c58cd', 'Flame-grilled beef patty, cheddar, lettuce, tomato and our house sauce in a toasted brioche bun.', true),
    P(2, 1, 'Crispy Chicken Burger', 280, 250, 'photo-1550547660-d9450f859349', 'Buttermilk fried chicken thigh, pickles and garlic mayo.', true),
    P(3, 1, 'Double Cheese Smash', 420, null, 'photo-1553979459-d2229ba7433b', 'Two smashed beef patties with double cheese and caramelised onion.'),
    P(4, 2, 'Margherita Pizza', 550, null, 'photo-1565299624946-b28f40a0ae38', 'San Marzano tomato, fresh mozzarella and basil on a hand-stretched base.', true),
    P(5, 2, 'BBQ Chicken Pizza', 690, 620, 'photo-1513104890138-7c749659a591', 'Smoky BBQ chicken, red onion, capsicum and mozzarella.'),
    P(6, 3, 'Chicken Biryani', 260, null, 'photo-1504674900247-0877df9cc836', 'Fragrant basmati rice slow-cooked with spiced chicken, served with raita.', true),
    P(7, 3, 'Beef Tehari', 240, null, 'photo-1512058564366-18510be2db19', 'Old Dhaka style tehari with tender beef and mustard oil.'),
    P(8, 4, 'Creamy Alfredo Pasta', 380, null, 'photo-1563379926898-05f4575a45d8', 'Fettuccine in parmesan cream sauce with grilled chicken and mushroom.', true),
    P(9, 4, 'Spicy Arrabbiata', 340, 299, 'photo-1551183053-bf91a1d81141', 'Penne tossed in a fiery tomato, garlic and chilli sauce.'),
    P(10, 5, 'Grilled Chicken Salad', 290, null, 'photo-1512621776951-a57141f2eefd', 'Mixed greens, grilled chicken, cherry tomato and honey-mustard dressing.'),
    P(11, 5, 'Garden Bowl', 240, null, 'photo-1546069901-ba9599a7e63c', 'Seasonal vegetables, chickpeas, avocado and tahini.'),
    P(12, 6, 'Chocolate Lava Cake', 220, null, 'photo-1565958011703-44f9829ba187', 'Warm chocolate cake with a molten centre and vanilla ice cream.', true),
    P(13, 6, 'Classic Pancakes', 190, 160, 'photo-1567620905732-2d1ec7ab7445', 'Fluffy pancakes with maple syrup and fresh berries.'),
    P(14, 7, 'Fresh Lemon Mint', 120, null, 'photo-1544145945-f90425340c7e', 'Fresh lemon, mint and a hint of ginger over ice.'),
    P(15, 7, 'Mango Lassi', 150, null, 'photo-1553530666-ba11a7da3888', 'Thick yoghurt lassi blended with ripe mango.'),
  ]

  const users = [
    { id: 1, name: 'Admin', email: 'admin@demo.com', password: 'password', phone: '01700000000', address: '', role: 'admin', created_at: daysAgo(60) },
    { id: 2, name: 'Demo Customer', email: 'customer@demo.com', password: 'password', phone: '01811111111', address: 'House 7, Road 3, Banani, Dhaka', role: 'customer', created_at: daysAgo(20) },
    { id: 3, name: 'Rahim (Delivery)', email: 'rahim@demo.com', password: 'password', phone: '01922222222', address: '', role: 'delivery', created_at: daysAgo(40) },
  ]

  const reviews = [
    { id: 1, product_id: 1, user_id: 2, user_name: 'Demo Customer', rating: 5, comment: 'Juicy and perfectly cooked. Best burger in town.', created_at: daysAgo(6) },
    { id: 2, product_id: 6, user_id: 2, user_name: 'Demo Customer', rating: 5, comment: 'Tastes just like home. Generous portion too.', created_at: daysAgo(4) },
    { id: 3, product_id: 4, user_id: 2, user_name: 'Demo Customer', rating: 4, comment: 'Thin crust, fresh basil. Arrived hot.', created_at: daysAgo(3) },
    { id: 4, product_id: 12, user_id: 2, user_name: 'Demo Customer', rating: 5, comment: 'The centre really is molten. Loved it.', created_at: daysAgo(2) },
    { id: 5, product_id: 8, user_id: 2, user_name: 'Demo Customer', rating: 4, comment: 'Rich and creamy without being heavy.', created_at: daysAgo(1) },
  ]

  const chefs = [
    { id: 1, name: 'Arif Hossain', designation: 'Head Chef', image: u('photo-1577219491135-ce391730fb2c', 600), bio: '15 years across Dhaka and Dubai kitchens.' },
    { id: 2, name: 'Nusrat Jahan', designation: 'Pastry Chef', image: u('photo-1583394293214-28ded15ee548', 600), bio: 'Everything sweet on the menu is hers.' },
    { id: 3, name: 'Tanvir Ahmed', designation: 'Grill Master', image: u('photo-1581299894007-aaa50297cf16', 600), bio: 'Looks after the flame and every patty on it.' },
  ]

  const banners = [
    { id: 1, title: 'Dinner, cooked fresh and brought to your door', subtitle: 'Order from the full menu. Most deliveries reach you in about 30 minutes.', image: u('photo-1504674900247-0877df9cc836', 1200), button_text: 'Order now', button_link: '/menu', is_active: true },
    { id: 2, title: 'Burgers straight off a real flame grill', subtitle: 'Hand-pressed patties, toasted brioche and sauces made in house.', image: u('photo-1568901346375-23c9450c58cd', 1200), button_text: 'See burgers', button_link: '/menu?category=1', is_active: true },
    { id: 3, title: 'Pasta tossed to order, never reheated', subtitle: 'Sauces start in the pan when your order comes in.', image: u('photo-1563379926898-05f4575a45d8', 1200), button_text: 'See pasta', button_link: '/menu?category=4', is_active: true },
  ]

  const coupons = [
    { id: 1, code: 'WELCOME10', type: 'percent', value: 10, min_order: 300, expires_at: null, is_active: true },
    { id: 2, code: 'SAVE50', type: 'fixed', value: 50, min_order: 500, expires_at: null, is_active: true },
  ]

  const charges = [
    { id: 1, name: 'Delivery charge', type: 'fixed', amount: 60, is_active: true },
    { id: 2, name: 'VAT (5%)', type: 'percent', amount: 5, is_active: true },
  ]

  const item = (p, quantity) => ({ product_id: p.id, name: p.name, price: p.discount_price || p.price, quantity, image: p.image })
  const order = (id, days, status, payment_method, payment_status, items) => {
    const subtotal = items.reduce((s, i) => s + i.price * i.quantity, 0)
    const charges_total = 60 + Math.round(subtotal * 0.05 * 100) / 100
    return {
      id, order_number: 'ORD-10' + (40 + id), user_id: 2,
      customer_name: 'Demo Customer', phone: '01811111111', address: 'House 7, Road 3, Banani, Dhaka', note: '',
      items, subtotal, discount: 0, coupon_code: null,
      charge_lines: [{ name: 'Delivery charge', amount: 60 }, { name: 'VAT (5%)', amount: charges_total - 60 }],
      charges_total, total: subtotal + charges_total,
      payment_method, payment_status, status,
      delivery_man_id: status === 'pending' ? null : 3, location_note: status === 'out_for_delivery' ? 'Rider has crossed Gulshan 1' : '',
      created_at: daysAgo(days),
    }
  }
  const orders = [
    order(1, 5, 'delivered', 'cod', 'paid', [item(products[0], 2), item(products[13], 2)]),
    order(2, 3, 'delivered', 'bkash', 'paid', [item(products[3], 1), item(products[11], 1)]),
    order(3, 1, 'delivered', 'cod', 'paid', [item(products[5], 3)]),
    order(4, 0.05, 'out_for_delivery', 'bkash', 'paid', [item(products[7], 1), item(products[14], 1)]),
    order(5, 0.01, 'pending', 'cod', 'unpaid', [item(products[1], 2), item(products[12], 1)]),
  ]

  const reservations = [
    { id: 1, user_id: 2, name: 'Demo Customer', email: 'customer@demo.com', phone: '01811111111', date: new Date(Date.now() + 2 * 86400000).toISOString().slice(0, 10), time: '19:30', guests: 4, message: 'Window side if possible.', status: 'pending', created_at: daysAgo(0.2) },
  ]

  return { settings: { ...defaultSettings }, categories, products, users, reviews, chefs, banners, coupons, charges, orders, reservations }
}

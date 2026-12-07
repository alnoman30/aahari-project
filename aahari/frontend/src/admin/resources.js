// Each entry below becomes a full admin page at /admin/<key>:
// a table (columns) plus an add/edit form (fields).
const typeOptions = [
  { value: 'fixed', label: 'Fixed amount' },
  { value: 'percent', label: 'Percent (%)' },
]

export const resources = {
  products: {
    title: 'Dishes',
    singular: 'dish',
    resource: 'products',
    defaults: { is_available: true, is_featured: false },
    columns: [
      { label: 'Photo', key: 'image', type: 'image' },
      { label: 'Name', key: 'name', strong: true },
      { label: 'Category', get: (r) => r.category?.name },
      { label: 'Price', key: 'price', type: 'money' },
      { label: 'Offer price', key: 'discount_price', type: 'money' },
      { label: 'Featured', key: 'is_featured', type: 'bool' },
      { label: 'Available', key: 'is_available', type: 'bool' },
    ],
    fields: [
      { name: 'name', label: 'Dish name', required: true },
      { name: 'category_id', label: 'Category', type: 'select', optionsFrom: 'categories', required: true },
      { name: 'price', label: 'Price', type: 'number', required: true },
      { name: 'discount_price', label: 'Offer price', type: 'number', help: 'Leave empty when there is no offer.' },
      { name: 'description', label: 'Description', type: 'textarea' },
      { name: 'image', label: 'Photo', type: 'image' },
      { name: 'is_featured', label: 'Show in "Popular" on the home page', type: 'checkbox' },
      { name: 'is_available', label: 'Available to order', type: 'checkbox' },
    ],
  },

  categories: {
    title: 'Categories',
    singular: 'category',
    resource: 'categories',
    columns: [
      { label: 'Photo', key: 'image', type: 'image' },
      { label: 'Name', key: 'name', strong: true },
    ],
    fields: [
      { name: 'name', label: 'Category name', required: true },
      { name: 'image', label: 'Photo', type: 'image' },
    ],
  },

  coupons: {
    title: 'Coupons',
    singular: 'coupon',
    resource: 'coupons',
    defaults: { type: 'percent', is_active: true, min_order: 0 },
    columns: [
      { label: 'Code', key: 'code', strong: true },
      { label: 'Discount', get: (r) => (r.type === 'percent' ? `${Number(r.value)}%` : `৳${Number(r.value)}`) },
      { label: 'Minimum order', key: 'min_order', type: 'money' },
      { label: 'Expires', key: 'expires_at', type: 'date' },
      { label: 'Active', key: 'is_active', type: 'bool' },
    ],
    fields: [
      { name: 'code', label: 'Coupon code', required: true, placeholder: 'EID20' },
      { name: 'type', label: 'Discount type', type: 'select', options: typeOptions, required: true },
      { name: 'value', label: 'Discount value', type: 'number', required: true },
      { name: 'min_order', label: 'Minimum order amount', type: 'number' },
      { name: 'expires_at', label: 'Expiry date', type: 'date', help: 'Leave empty for no expiry.' },
      { name: 'is_active', label: 'Active', type: 'checkbox' },
    ],
  },

  charges: {
    title: 'Charges',
    singular: 'charge',
    resource: 'charges',
    defaults: { type: 'fixed', is_active: true },
    columns: [
      { label: 'Name', key: 'name', strong: true },
      { label: 'Amount', get: (r) => (r.type === 'percent' ? `${Number(r.amount)}%` : `৳${Number(r.amount)}`) },
      { label: 'Active', key: 'is_active', type: 'bool' },
    ],
    fields: [
      { name: 'name', label: 'Charge name', required: true, placeholder: 'Delivery charge, VAT…' },
      { name: 'type', label: 'Type', type: 'select', options: typeOptions, required: true },
      { name: 'amount', label: 'Amount', type: 'number', required: true },
      { name: 'is_active', label: 'Add this charge to every order', type: 'checkbox' },
    ],
  },

  banners: {
    title: 'Home page banners',
    singular: 'banner',
    resource: 'banners',
    defaults: { is_active: true, button_text: 'Order now', button_link: '/menu' },
    columns: [
      { label: 'Image', key: 'image', type: 'image' },
      { label: 'Title', key: 'title', strong: true, wrap: true },
      { label: 'Button', key: 'button_text' },
      { label: 'Active', key: 'is_active', type: 'bool' },
    ],
    fields: [
      { name: 'title', label: 'Headline', required: true },
      { name: 'subtitle', label: 'Sub text', type: 'textarea', rows: 2 },
      { name: 'image', label: 'Image', type: 'image' },
      { name: 'button_text', label: 'Button text' },
      { name: 'button_link', label: 'Button link', help: 'For example /menu or /reservation' },
      { name: 'is_active', label: 'Show on the home page', type: 'checkbox' },
    ],
  },

  chefs: {
    title: 'Chefs',
    singular: 'chef',
    resource: 'chefs',
    columns: [
      { label: 'Photo', key: 'image', type: 'image' },
      { label: 'Name', key: 'name', strong: true },
      { label: 'Role', key: 'designation' },
    ],
    fields: [
      { name: 'name', label: 'Name', required: true },
      { name: 'designation', label: 'Role', required: true, placeholder: 'Head Chef' },
      { name: 'bio', label: 'Short bio', type: 'textarea', rows: 2 },
      { name: 'image', label: 'Photo', type: 'image' },
    ],
  },

  customers: {
    title: 'Customers',
    singular: 'customer',
    resource: 'users',
    params: { role: 'customer' },
    canCreate: false,
    columns: [
      { label: 'Name', key: 'name', strong: true },
      { label: 'Email', key: 'email' },
      { label: 'Phone', key: 'phone' },
      { label: 'Joined', key: 'created_at', type: 'date' },
    ],
    fields: [
      { name: 'name', label: 'Name', required: true },
      { name: 'phone', label: 'Phone' },
      { name: 'address', label: 'Address', type: 'textarea', rows: 2 },
    ],
  },

  staff: {
    title: 'Admins & delivery riders',
    singular: 'team member',
    resource: 'users',
    params: { role: 'staff' },
    defaults: { role: 'delivery' },
    columns: [
      { label: 'Name', key: 'name', strong: true },
      { label: 'Email', key: 'email' },
      { label: 'Phone', key: 'phone' },
      { label: 'Role', get: (r) => (r.role === 'admin' ? 'Admin' : 'Delivery rider') },
    ],
    fields: [
      { name: 'name', label: 'Name', required: true },
      { name: 'email', label: 'Email', type: 'email', required: true },
      { name: 'phone', label: 'Phone', required: true },
      {
        name: 'role',
        label: 'Role',
        type: 'select',
        required: true,
        options: [
          { value: 'delivery', label: 'Delivery rider' },
          { value: 'admin', label: 'Admin' },
        ],
      },
      { name: 'password', label: 'Password', type: 'password', help: 'When editing, leave empty to keep the current password.' },
    ],
  },
}

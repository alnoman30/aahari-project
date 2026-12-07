import { useEffect, useState } from 'react'
import { Link, NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom'
import {
  CalendarCheck, ChefHat, ExternalLink, Image, LayoutDashboard, LayoutGrid, LogOut, Menu as MenuIcon,
  Receipt, Settings, ShoppingCart, Tag, Users, UserCog, UtensilsCrossed, X,
} from 'lucide-react'
import { useAuth } from '../context/AuthContext'
import { Logo } from '../components/Navbar'

const groups = [
  ['Overview', [
    { to: '/admin', label: 'Dashboard', icon: LayoutDashboard, end: true },
    { to: '/admin/orders', label: 'Orders', icon: ShoppingCart },
    { to: '/admin/reservations', label: 'Reservations', icon: CalendarCheck },
  ]],
  ['Menu', [
    { to: '/admin/products', label: 'Dishes', icon: UtensilsCrossed },
    { to: '/admin/categories', label: 'Categories', icon: LayoutGrid },
    { to: '/admin/coupons', label: 'Coupons', icon: Tag },
    { to: '/admin/charges', label: 'Charges', icon: Receipt },
  ]],
  ['Website', [
    { to: '/admin/banners', label: 'Banners', icon: Image },
    { to: '/admin/chefs', label: 'Chefs', icon: ChefHat },
    { to: '/admin/settings', label: 'Settings', icon: Settings },
  ]],
  ['People', [
    { to: '/admin/customers', label: 'Customers', icon: Users },
    { to: '/admin/staff', label: 'Admins & riders', icon: UserCog },
  ]],
]

export default function AdminLayout() {
  const { user, logout } = useAuth()
  const [open, setOpen] = useState(false)
  const location = useLocation()
  const navigate = useNavigate()

  useEffect(() => {
    setOpen(false)
  }, [location.pathname])

  return (
    <div className="min-h-screen bg-soft/70">
      {open && <div className="fixed inset-0 z-30 bg-black/30 lg:hidden" onClick={() => setOpen(false)} />}

      <aside className={`fixed inset-y-0 left-0 z-40 flex w-64 flex-col border-r border-line bg-white transition-transform lg:translate-x-0 ${open ? 'translate-x-0' : '-translate-x-full'}`}>
        <div className="flex h-[72px] items-center justify-between border-b border-line px-5">
          <Logo />
          <button onClick={() => setOpen(false)} className="cursor-pointer lg:hidden" aria-label="Close menu"><X className="h-5 w-5" /></button>
        </div>
        <nav className="flex-1 overflow-y-auto px-3 py-4">
          {groups.map(([title, items]) => (
            <div key={title} className="mb-5">
              <p className="mb-1.5 px-3 text-[11px] font-semibold uppercase tracking-wider text-muted">{title}</p>
              {items.map((i) => (
                <NavLink
                  key={i.to}
                  to={i.to}
                  end={i.end}
                  className={({ isActive }) =>
                    `flex items-center gap-3 px-3 py-2.5 text-sm font-medium transition ${isActive ? 'bg-brand-soft text-brand' : 'text-ink hover:bg-soft'}`
                  }
                >
                  <i.icon className="h-4 w-4" /> {i.label}
                </NavLink>
              ))}
            </div>
          ))}
        </nav>
        <div className="border-t border-line p-3">
          <button onClick={async () => { await logout(); navigate('/') }} className="flex w-full cursor-pointer items-center gap-3 px-3 py-2.5 text-sm font-medium hover:bg-soft">
            <LogOut className="h-4 w-4" /> Log out
          </button>
        </div>
      </aside>

      <div className="lg:pl-64">
        <header className="sticky top-0 z-20 flex h-[72px] items-center justify-between border-b border-line bg-white px-4 sm:px-8">
          <button onClick={() => setOpen(true)} className="flex h-10 w-10 cursor-pointer items-center justify-center border border-line lg:hidden" aria-label="Open menu">
            <MenuIcon className="h-5 w-5" />
          </button>
          <p className="hidden text-sm text-muted lg:block">Signed in as <span className="font-semibold text-ink">{user.name}</span></p>
          <Link to="/" className="btn btn-outline btn-sm">View website <ExternalLink className="h-3.5 w-3.5" /></Link>
        </header>
        <main className="p-4 sm:p-8">
          <Outlet />
        </main>
      </div>
    </div>
  )
}

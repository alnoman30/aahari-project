import { useEffect, useRef, useState } from 'react'
import { Link, NavLink, useLocation, useNavigate } from 'react-router-dom'
import { ChevronDown, LayoutDashboard, LogOut, Package, ShoppingBag, User } from 'lucide-react'
import { useAuth } from '../context/AuthContext'
import { useCart } from '../context/CartContext'
import { useSettings } from '../context/SettingsContext'
import { DEMO } from '../api/client'

const links = [
  { to: '/menu', label: 'Menu' },
  { to: '/reservation', label: 'Book a table' },
  { to: '/track', label: 'Track order' },
]

export function Logo({ light = false }) {
  const { settings } = useSettings()
  return (
    <Link to="/" className="group flex items-center gap-3" aria-label={`${settings.site_name} home`}>
      <span className="h-3 w-3 rotate-45 bg-gold transition-transform duration-700 group-hover:rotate-[225deg]" />
      <span className={`font-display text-[1.75rem] leading-none tracking-tight ${light ? 'text-white' : 'text-ink'}`}>{settings.site_name}</span>
    </Link>
  )
}

export default function Navbar() {
  const { user, isAdmin, logout } = useAuth()
  const { count, setOpen: openCart } = useCart()
  const [open, setOpen] = useState(false)
  const [menu, setMenu] = useState(false)
  const [hidden, setHidden] = useState(false)
  const [scrolled, setScrolled] = useState(false)
  const menuRef = useRef(null)
  const location = useLocation()
  const navigate = useNavigate()

  useEffect(() => {
    setOpen(false)
    setMenu(false)
  }, [location.pathname])

  useEffect(() => {
    const close = (e) => menuRef.current && !menuRef.current.contains(e.target) && setMenu(false)
    document.addEventListener('mousedown', close)
    return () => document.removeEventListener('mousedown', close)
  }, [])

  // The bar steps out of the way while reading down and returns on the way up.
  useEffect(() => {
    let last = window.scrollY
    const onScroll = () => {
      const y = window.scrollY
      setScrolled(y > 20)
      if (Math.abs(y - last) > 6) setHidden(y > last && y > 240)
      last = y
    }
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  const linkClass = ({ isActive }) => `link-line pb-1 text-[15px] font-medium ${isActive ? 'is-active' : ''}`

  const signOut = async () => {
    await logout()
    navigate('/')
  }

  return (
    <header
      className={`sticky top-0 z-40 bg-white transition-[transform,box-shadow] duration-500 ${hidden && !open ? '-translate-y-full' : ''} ${
        scrolled ? 'shadow-[0_1px_0_var(--color-line)]' : ''
      }`}
    >
      {DEMO && (
        <div className="bg-black px-4 py-1.5 text-center text-xs text-white/80">
          Demo mode: log in with admin@demo.com or customer@demo.com, password "password"
        </div>
      )}
      <div className="wrap flex h-[76px] items-center justify-between gap-6">
        <Logo />

        <nav className="hidden items-center gap-10 md:flex">
          {links.map((l) => (
            <NavLink key={l.to} to={l.to} className={linkClass}>
              {l.label}
            </NavLink>
          ))}
        </nav>

        <div className="flex items-center gap-2">
          {user ? (
            <div className="relative hidden md:block" ref={menuRef}>
              <button onClick={() => setMenu((v) => !v)} className="flex h-11 cursor-pointer items-center gap-2 pl-1.5 pr-3 hover:bg-soft">
                <span className="flex h-8 w-8 items-center justify-center rounded-full bg-ink text-sm font-medium text-gold">
                  {user.name?.[0]?.toUpperCase()}
                </span>
                <span className="max-w-24 truncate text-sm font-medium">{user.name}</span>
                <ChevronDown className={`h-4 w-4 text-muted transition-transform ${menu ? 'rotate-180' : ''}`} />
              </button>
              {menu && (
                <div className="page-in absolute right-0 mt-2 w-52 overflow-hidden border border-line bg-white py-1.5 shadow-2xl shadow-black/10">
                  {isAdmin && <MenuItem to="/admin" icon={LayoutDashboard} label="Admin panel" />}
                  <MenuItem to="/orders" icon={Package} label="My orders" />
                  <MenuItem to="/profile" icon={User} label="Profile" />
                  <button onClick={signOut} className="flex w-full cursor-pointer items-center gap-3 px-4 py-2.5 text-left text-sm hover:bg-soft">
                    <LogOut className="h-4 w-4 text-muted" /> Log out
                  </button>
                </div>
              )}
            </div>
          ) : (
            <Link to="/login" className="link-line mr-3 hidden pb-1 text-[15px] font-medium md:inline">Log in</Link>
          )}

          <button onClick={() => openCart(true)} className="flex h-11 cursor-pointer items-center gap-2 bg-ink pl-4 pr-1.5 text-sm font-medium text-white transition-colors hover:bg-brand-dark" aria-label={`Open cart, ${count} items`}>
            <ShoppingBag className="h-4 w-4" />
            <span className="hidden sm:inline">Cart</span>
            <span className="flex h-8 min-w-8 items-center justify-center bg-gold px-2 text-xs font-bold text-ink">{count}</span>
          </button>

          <button onClick={() => setOpen((v) => !v)} className="relative ml-1 flex h-11 w-11 cursor-pointer items-center justify-center md:hidden" aria-label="Menu" aria-expanded={open}>
            <span className={`absolute h-0.5 w-6 bg-ink transition-transform duration-300 ${open ? 'rotate-45' : '-translate-y-1'}`} />
            <span className={`absolute h-0.5 w-6 bg-ink transition-transform duration-300 ${open ? '-rotate-45' : 'translate-y-1'}`} />
          </button>
        </div>
      </div>

      {/* Mobile menu */}
      <div className={`grid overflow-hidden bg-white transition-[grid-template-rows] duration-500 md:hidden ${open ? 'grid-rows-[1fr] border-t border-line' : 'grid-rows-[0fr]'}`}>
        <div className="min-h-0">
          <div className="wrap flex flex-col py-6">
            {[{ to: '/', label: 'Home' }, ...links].map((l) => (
              <Link key={l.to} to={l.to} className="py-2 font-display text-4xl">{l.label}</Link>
            ))}
            <div className="my-5 border-t border-line" />
            {user ? (
              <div className="flex flex-col gap-3 text-[15px] font-medium">
                {isAdmin && <Link to="/admin">Admin panel</Link>}
                <Link to="/orders">My orders</Link>
                <Link to="/profile">Profile</Link>
                <button onClick={signOut} className="cursor-pointer text-left text-muted">Log out</button>
              </div>
            ) : (
              <Link to="/login" className="btn btn-primary">Log in</Link>
            )}
          </div>
        </div>
      </div>
    </header>
  )
}

function MenuItem({ to, icon: Icon, label }) {
  return (
    <Link to={to} className="flex items-center gap-3 px-4 py-2.5 text-sm hover:bg-soft">
      <Icon className="h-4 w-4 text-muted" /> {label}
    </Link>
  )
}

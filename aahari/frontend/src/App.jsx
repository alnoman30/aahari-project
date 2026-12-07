import { useEffect } from 'react'
import Lenis from 'lenis'
import { Navigate, Outlet, Route, Routes, useLocation } from 'react-router-dom'
import { useAuth } from './context/AuthContext'
import Navbar from './components/Navbar'
import Footer from './components/Footer'
import { Loader } from './components/ui'
import CartDrawer from './components/CartDrawer'
import Preloader from './components/Preloader'
import { gsap, reduced, ScrollTrigger, scrollToTop } from './lib/motion'

import Home from './pages/Home'
import Menu from './pages/Menu'
import ProductDetail from './pages/ProductDetail'
import Cart from './pages/Cart'
import Checkout from './pages/Checkout'
import OrderSuccess from './pages/OrderSuccess'
import MyOrders from './pages/MyOrders'
import OrderDetail from './pages/OrderDetail'
import TrackOrder from './pages/TrackOrder'
import Reservation from './pages/Reservation'
import { Login, Register } from './pages/Auth'
import Profile from './pages/Profile'
import NotFound from './pages/NotFound'

import AdminLayout from './admin/AdminLayout'
import Dashboard from './admin/Dashboard'
import AdminOrders from './admin/Orders'
import AdminReservations from './admin/Reservations'
import AdminSettings from './admin/Settings'
import CrudPage from './admin/CrudPage'
import { resources } from './admin/resources'

function ScrollToTop() {
  const { pathname } = useLocation()
  useEffect(() => {
    scrollToTop()
  }, [pathname])
  return null
}

function SiteLayout() {
  const { pathname } = useLocation()

  // Smooth, weighted scrolling for the public site, kept in step with GSAP.
  useEffect(() => {
    if (reduced) return
    const lenis = new Lenis({ duration: 1.15, smoothWheel: true })
    window.__lenis = lenis
    lenis.on('scroll', ScrollTrigger.update)
    const tick = (time) => lenis.raf(time * 1000)
    gsap.ticker.add(tick)
    gsap.ticker.lagSmoothing(0)
    // Scroll animations (the footer name, image reveals…) are measured against the
    // page height. Every page has a different height and content arrives a moment
    // after the page opens, so measure again whenever the height changes.
    let lastHeight = 0
    let timer
    const watcher = new ResizeObserver(() => {
      clearTimeout(timer)
      timer = setTimeout(() => {
        const height = document.documentElement.scrollHeight
        if (Math.abs(height - lastHeight) < 2) return
        ScrollTrigger.refresh()
        lastHeight = document.documentElement.scrollHeight
      }, 120)
    })
    watcher.observe(document.body)
    return () => {
      watcher.disconnect()
      clearTimeout(timer)
      gsap.ticker.remove(tick)
      lenis.destroy()
      window.__lenis = null
    }
  }, [])

  return (
    <div className="flex min-h-screen flex-col">
      <Preloader />
      <Navbar />
      <main key={pathname} className={`page-in flex-1 ${pathname === '/' ? '' : 'pb-28'}`}>
        <Outlet />
      </main>
      <Footer />
      <CartDrawer />
    </div>
  )
}

// Sends guests to the login page and keeps customers out of the admin panel.
function Protected({ admin = false }) {
  const { user, loading } = useAuth()
  const location = useLocation()
  if (loading) return <Loader />
  if (!user) return <Navigate to="/login" state={{ from: location.pathname }} replace />
  if (admin && user.role !== 'admin') return <Navigate to="/" replace />
  return <Outlet />
}

export default function App() {
  return (
    <>
      <ScrollToTop />
      <Routes>
        <Route element={<SiteLayout />}>
          <Route path="/" element={<Home />} />
          <Route path="/menu" element={<Menu />} />
          <Route path="/menu/:id" element={<ProductDetail />} />
          <Route path="/cart" element={<Cart />} />
          <Route path="/track" element={<TrackOrder />} />
          <Route path="/reservation" element={<Reservation />} />
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          <Route element={<Protected />}>
            <Route path="/checkout" element={<Checkout />} />
            <Route path="/order-success/:id" element={<OrderSuccess />} />
            <Route path="/orders" element={<MyOrders />} />
            <Route path="/orders/:id" element={<OrderDetail />} />
            <Route path="/profile" element={<Profile />} />
          </Route>
          <Route path="*" element={<NotFound />} />
        </Route>

        <Route element={<Protected admin />}>
          <Route path="/admin" element={<AdminLayout />}>
            <Route index element={<Dashboard />} />
            <Route path="orders" element={<AdminOrders />} />
            <Route path="reservations" element={<AdminReservations />} />
            <Route path="settings" element={<AdminSettings />} />
            {Object.entries(resources).map(([path, config]) => (
              <Route key={path} path={path} element={<CrudPage key={path} {...config} />} />
            ))}
          </Route>
        </Route>
      </Routes>
    </>
  )
}

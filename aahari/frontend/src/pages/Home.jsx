import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { ArrowLeft, ArrowRight, Plus, Star } from 'lucide-react'
import { api } from '../api/client'
import { useCart } from '../context/CartContext'
import { useSettings } from '../context/SettingsContext'
import { gsap, introDelay, reduced, ScrollTrigger } from '../lib/motion'
import { money } from '../utils/format'
import { unitPrice } from '../utils/pricing'
import ProductCard from '../components/ProductCard'
import { ClipImage, CountUp, MaskText, ScrubWords } from '../components/motion'
import { Img, Loader, SectionTitle } from '../components/ui'

export default function Home() {
  const { settings } = useSettings()
  const [data, setData] = useState(null)

  useEffect(() => {
    Promise.all([api.get('/banners'), api.get('/categories'), api.get('/products'), api.get('/chefs')])
      .then(([banners, categories, products, chefs]) => setData({ banners, categories, products, chefs }))
      .catch(() => setData({ banners: [], categories: [], products: [], chefs: [] }))
  }, [])

  // Scroll positions are measured again once the real content is on the page.
  useEffect(() => {
    if (!data) return
    const t = setTimeout(() => ScrollTrigger.refresh(), 400)
    return () => clearTimeout(t)
  }, [data])

  if (!data) return <Loader className="h-[80vh]" />

  const { banners, categories, products, chefs } = data
  const featured = products.filter((p) => p.is_featured).slice(0, 8)
  const rated = products.filter((p) => p.rating_count > 0)
  const topRated = [...rated].sort((a, b) => b.rating_avg - a.rating_avg || b.rating_count - a.rating_count).slice(0, 5)
  const average = rated.length ? rated.reduce((s, p) => s + Number(p.rating_avg), 0) / rated.length : 0

  return (
    <>
      <Hero banners={banners} settings={settings} />
      {categories.length > 0 && <CategoryMarquee categories={categories} />}
      {featured.length > 0 && <Featured products={featured} />}
      <About settings={settings} dishes={products.length} categories={categories.length} average={average} />
      {topRated.length > 0 && <TopRated products={topRated} />}
      {chefs.length > 0 && <Chefs chefs={chefs} />}
      <ReserveBand settings={settings} />
    </>
  )
}

/* ------------------------------------------------------------------ */
/* Hero: headline on white, a full-height photo that runs to the edge   */
/* ------------------------------------------------------------------ */
function Hero({ banners, settings }) {
  const slides = banners.length
    ? banners
    : [{ id: 0, title: settings.tagline, subtitle: '', image: settings.about_image, button_text: 'Order now', button_link: '/menu' }]
  const count = slides.length
  const [index, setIndex] = useState(0)
  const root = useRef(null)
  const frame = useRef(null)
  const drift = useRef(null)
  const layers = useRef([])
  const previous = useRef(0)
  const started = useRef(false)
  const slide = slides[index % count]
  const go = (step) => setIndex((i) => (i + step + count) % count)

  useEffect(() => {
    if (count < 2) return
    const t = setInterval(() => setIndex((i) => (i + 1) % count), 7000)
    return () => clearInterval(t)
  }, [count, index])

  // One-time entrance, then the photo drifts slowly as the page scrolls.
  useLayoutEffect(() => {
    if (reduced) return
    const ctx = gsap.context(() => {
      const d = introDelay()
      gsap.fromTo(
        frame.current,
        { clipPath: 'inset(0% 0% 100% 0%)' },
        { clipPath: 'inset(0% 0% 0% 0%)', duration: 1.7, delay: d, ease: 'expo.inOut' },
      )
      gsap.from(drift.current, { scale: 1.25, duration: 2.4, delay: d, ease: 'expo.out' })
      gsap.from('[data-hero-fade]', { opacity: 0, y: 22, duration: 1, stagger: 0.09, delay: d + 0.6, ease: 'power3.out' })
      gsap.to(drift.current, {
        yPercent: 14,
        ease: 'none',
        scrollTrigger: { trigger: root.current, start: 'top top', end: 'bottom top', scrub: true },
      })
    }, root)
    return () => ctx.revert()
  }, [])

  // A new photo wipes in from the right, over the one before it.
  useLayoutEffect(() => {
    const els = layers.current
    els.forEach((el, i) => el && (el.style.zIndex = i === index ? 2 : i === previous.current ? 1 : 0))
    let tweens = []
    if (!reduced && started.current && els[index]) {
      tweens = [
        gsap.fromTo(els[index], { clipPath: 'inset(0% 0% 0% 100%)' }, { clipPath: 'inset(0% 0% 0% 0%)', duration: 1.35, ease: 'expo.inOut' }),
        gsap.fromTo(els[index].firstChild, { scale: 1.25 }, { scale: 1, duration: 1.9, ease: 'expo.out' }),
      ]
    }
    started.current = true
    previous.current = index
    return () => tweens.forEach((t) => t.progress(1).kill())
  }, [index])

  return (
    <section ref={root}>
      <div className="lg:grid lg:min-h-[calc(100svh-104px)] lg:grid-cols-2">
        <div className="flex flex-col justify-center px-5 py-14 sm:px-8 lg:py-20 lg:pl-[max(2rem,calc((100vw-1320px)/2+2rem))] lg:pr-16">
          <MaskText
            as="h1"
            key={slide.id}
            immediate
            intro={!started.current}
            text={slide.title}
            className="text-[clamp(2.75rem,5.6vw,5.75rem)] leading-[1.04]"
          />
          <div data-hero-fade className="mt-8 h-px w-24 bg-gold" />
          <p data-hero-fade className="mt-8 max-w-md text-xl text-muted">{slide.subtitle}</p>
          <div data-hero-fade className="mt-10 flex flex-wrap gap-3">
            <Link to={slide.button_link || '/menu'} className="btn btn-primary">{slide.button_text || 'Order now'}</Link>
            <Link to="/reservation" className="btn btn-outline">Book a table</Link>
          </div>
        </div>

        <div className="relative h-[110vw] max-h-[80vh] lg:h-auto lg:max-h-none">
          <div ref={frame} className="absolute inset-0 overflow-hidden bg-soft">
            <div ref={drift} className="absolute inset-x-0 -top-[14%] h-[114%]">
              {slides.map((s, i) => (
                <div key={s.id} ref={(el) => (layers.current[i] = el)} className="absolute inset-0 overflow-hidden">
                  <Img src={s.image} alt={i === index ? s.title : ''} className="h-full w-full object-cover" />
                </div>
              ))}
            </div>
          </div>

          {count > 1 && (
            <div data-hero-fade className="absolute bottom-0 left-0 z-10 flex">
              <div className="flex h-16 items-center bg-gold px-6 font-display text-2xl">
                {index + 1} <span className="mx-2 text-base text-ink/50">of</span> {count}
              </div>
              <button onClick={() => go(-1)} aria-label="Previous photo" className="flex h-16 w-16 cursor-pointer items-center justify-center bg-ink text-white transition-colors hover:bg-white hover:text-ink">
                <ArrowLeft className="h-5 w-5" />
              </button>
              <button onClick={() => go(1)} aria-label="Next photo" className="flex h-16 w-16 cursor-pointer items-center justify-center border-l border-white/20 bg-ink text-white transition-colors hover:bg-white hover:text-ink">
                <ArrowRight className="h-5 w-5" />
              </button>
            </div>
          )}
        </div>
      </div>

      <div className="border-b border-line">
        <dl className="wrap grid divide-y divide-line sm:grid-cols-3 sm:divide-x sm:divide-y-0">
          {[
            ['Delivery', 'About 30 minutes across the city'],
            ['Open', settings.opening_hours],
            ['Find us', settings.address],
          ].map(([term, value]) => (
            <div key={term} className="flex items-baseline gap-4 py-6 sm:px-8 sm:first:pl-0">
              <dt className="w-20 shrink-0 font-display text-lg italic text-gold-deep">{term}</dt>
              <dd>{value}</dd>
            </div>
          ))}
        </dl>
      </div>
    </section>
  )
}

/* ------------------------------------------------------------------ */
/* Categories: an endless strip that speeds up with the scroll          */
/* ------------------------------------------------------------------ */
function CategoryMarquee({ categories }) {
  const track = useRef(null)

  useLayoutEffect(() => {
    if (reduced) return
    const ctx = gsap.context(() => {
      const loop = gsap.to(track.current, { xPercent: -50, duration: 38, ease: 'none', repeat: -1 })
      ScrollTrigger.create({
        trigger: track.current,
        start: 'top bottom',
        end: 'bottom top',
        onUpdate: (self) => {
          const boost = 1 + Math.min(7, Math.abs(self.getVelocity()) / 260)
          gsap.to(loop, {
            timeScale: boost,
            duration: 0.25,
            overwrite: true,
            onComplete: () => gsap.to(loop, { timeScale: 1, duration: 1.4 }),
          })
        },
      })
    })
    return () => ctx.revert()
  }, [categories.length])

  const strip = reduced ? categories : [...categories, ...categories]

  return (
    <section className={`py-20 lg:py-28 ${reduced ? 'overflow-x-auto' : 'overflow-hidden'}`} aria-label="Menu categories">
      <div ref={track} className="flex w-max items-center">
        {strip.map((c, i) => (
          <Link
            key={i}
            to={`/menu?category=${c.id}`}
            aria-hidden={i >= categories.length}
            tabIndex={i >= categories.length ? -1 : 0}
            className="group flex shrink-0 items-center gap-7 px-7 lg:gap-10 lg:px-10"
          >
            <span className="block h-24 w-20 overflow-hidden lg:h-36 lg:w-28">
              <Img src={c.image} alt="" className="h-full w-full object-cover transition-transform duration-[1200ms] group-hover:scale-110" />
            </span>
            <span className="whitespace-nowrap font-display text-[clamp(3rem,7vw,6.5rem)] italic leading-none transition-colors duration-300 group-hover:text-gold-deep">
              {c.name}
            </span>
          </Link>
        ))}
      </div>
    </section>
  )
}

/* ------------------------------------------------------------------ */
/* Featured: on desktop the page holds still while the plates slide by  */
/* ------------------------------------------------------------------ */
function Featured({ products }) {
  const section = useRef(null)
  const track = useRef(null)

  useLayoutEffect(() => {
    if (reduced) return
    const mm = gsap.matchMedia()
    mm.add('(min-width: 1024px)', () => {
      const distance = () => Math.max(0, track.current.scrollWidth - window.innerWidth)
      gsap.to(track.current, {
        x: () => -distance(),
        ease: 'none',
        scrollTrigger: {
          trigger: section.current,
          start: 'top top',
          end: () => '+=' + distance(),
          pin: true,
          scrub: 0.7,
          anticipatePin: 1,
          invalidateOnRefresh: true,
        },
      })
    })
    return () => mm.revert()
  }, [products.length])

  return (
    <section ref={section} className="overflow-hidden bg-soft lg:flex lg:h-screen lg:items-center">
      <div
        ref={track}
        data-lenis-prevent-touch
        className="flex snap-x gap-8 overflow-x-auto px-5 py-20 sm:px-8 lg:w-max lg:snap-none lg:items-center lg:gap-12 lg:overflow-visible lg:px-[7vw] lg:py-0"
      >
        <div className="w-[78vw] shrink-0 snap-start self-center sm:w-[420px] lg:w-[32vw]">
          <MaskText text="The dishes people come back for" className="text-[clamp(2.4rem,5vw,4.75rem)] leading-[1.02]" />
          <p className="mt-5 max-w-sm text-lg text-muted">Picked by our kitchen. Keep scrolling to see them all.</p>
          <Link to="/menu" className="btn btn-primary mt-8">See the full menu</Link>
        </div>
        {products.map((p) => (
          <ProductCard key={p.id} product={p} className="w-[68vw] shrink-0 snap-start sm:w-[320px] lg:w-[min(26vw,calc((100vh-330px)*0.8))]" />
        ))}
        <div className="hidden w-[6vw] shrink-0 lg:block" />
      </div>
    </section>
  )
}

/* ------------------------------------------------------------------ */
/* About: green room, the story inks in while it is read                */
/* ------------------------------------------------------------------ */
function About({ settings, dishes, categories, average }) {
  const facts = [
    { value: dishes, label: 'dishes on the menu' },
    { value: categories, label: 'kinds of food to choose from' },
    ...(average ? [{ value: average, decimals: 1, label: 'average rating from customers' }] : []),
  ]
  return (
    <section className="bg-black text-white">
      <div className="wrap grid gap-14 py-24 lg:grid-cols-12 lg:gap-20 lg:py-40">
        <ClipImage src={settings.about_image} alt="Inside our restaurant" className="aspect-[4/5] lg:col-span-5" />
        <div className="flex flex-col justify-center lg:col-span-7">
          <MaskText text={settings.about_title} className="text-[clamp(2.4rem,5.2vw,4.75rem)] leading-[1.02]" />
          <ScrubWords text={settings.about_text} className="mt-9 font-display text-[clamp(1.3rem,2vw,1.9rem)] leading-[1.45]" />
          <dl className="mt-14 grid grid-cols-3 gap-6 border-t border-white/20 pt-9">
            {facts.map((f) => (
              <div key={f.label}>
                <dd className="font-display text-[clamp(2.5rem,5vw,4.5rem)] leading-none text-gold">
                  <CountUp value={f.value} decimals={f.decimals} />
                </dd>
                <dt className="mt-3 max-w-[16ch] text-sm text-white/70">{f.label}</dt>
              </div>
            ))}
          </dl>
        </div>
      </div>
    </section>
  )
}

/* ------------------------------------------------------------------ */
/* Top rated: set like a printed menu, one line per dish                */
/* ------------------------------------------------------------------ */
function TopRated({ products }) {
  const { add } = useCart()
  const list = useRef(null)

  useLayoutEffect(() => {
    if (reduced) return
    const ctx = gsap.context(() => {
      gsap.from('[data-row]', {
        opacity: 0,
        y: 40,
        duration: 0.9,
        stagger: 0.09,
        ease: 'power3.out',
        scrollTrigger: { trigger: list.current, start: 'top 82%', once: true },
      })
    }, list)
    return () => ctx.revert()
  }, [products.length])

  return (
    <section className="wrap py-24 lg:py-40">
      <SectionTitle
        title="Rated highest by the people who ate it"
        text="Ranked by reviews from customers who ordered the dish."
        action={<Link to="/menu?sort=rating" className="btn btn-outline">All top rated</Link>}
      />
      <ul ref={list} className="border-t border-ink">
        {products.map((p) => (
          <li key={p.id} data-row className="group relative border-b border-line transition-colors duration-500 hover:bg-soft">
            <div className="flex items-center gap-5 py-6 transition-[padding] duration-500 group-hover:px-4 lg:gap-10 lg:py-8">
              <Link to={`/menu/${p.id}`} className="shrink-0" tabIndex={-1} aria-hidden="true">
                <span className="block h-20 w-16 overflow-hidden lg:h-28 lg:w-24">
                  <Img src={p.image} alt="" className="h-full w-full object-cover transition-transform duration-[1200ms] ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-110" />
                </span>
              </Link>
              <div className="min-w-0 flex-1">
                <Link to={`/menu/${p.id}`} className="font-display text-[clamp(1.5rem,3.2vw,2.75rem)] leading-[1.1]">{p.name}</Link>
                <p className="mt-1 hidden max-w-xl truncate text-muted md:block">{p.description}</p>
              </div>
              <span className="hidden items-center gap-1.5 text-sm font-semibold sm:flex">
                <Star className="h-4 w-4 fill-gold text-gold" /> {p.rating_avg}
              </span>
              <span className="w-20 text-right font-display text-2xl lg:text-3xl">{money(unitPrice(p))}</span>
              <button
                onClick={() => add(p)}
                aria-label={`Add ${p.name} to cart`}
                className="flex h-11 w-11 shrink-0 cursor-pointer items-center justify-center border border-ink transition-colors duration-300 hover:bg-ink hover:text-white lg:h-14 lg:w-14"
              >
                <Plus className="h-5 w-5" />
              </button>
            </div>
          </li>
        ))}
      </ul>
    </section>
  )
}

/* ------------------------------------------------------------------ */
/* Chefs: three portraits hung at different heights                     */
/* ------------------------------------------------------------------ */
function Chefs({ chefs }) {
  const offsets = ['', 'md:mt-20', 'md:mt-40']
  return (
    <section className="wrap pb-24 lg:pb-40">
      <SectionTitle title="The hands behind the plates" />
      <div className="grid gap-10 md:grid-cols-3 md:gap-8">
        {chefs.map((c, i) => (
          <figure key={c.id} className={offsets[i % 3]}>
            <ClipImage src={c.image} alt={c.name} delay={(i % 3) * 0.12} className="aspect-[3/4]" />
            <figcaption className="mt-5">
              <h3 className="text-3xl">{c.name}</h3>
              <p className="mt-1 font-display text-lg italic text-gold-deep">{c.designation}</p>
              {c.bio && <p className="mt-2 max-w-xs text-sm text-muted">{c.bio}</p>}
            </figcaption>
          </figure>
        ))}
      </div>
    </section>
  )
}

/* ------------------------------------------------------------------ */
/* Reservation band                                                     */
/* ------------------------------------------------------------------ */
function ReserveBand({ settings }) {
  const root = useRef(null)
  const photo = useRef(null)

  useLayoutEffect(() => {
    if (reduced) return
    const ctx = gsap.context(() => {
      gsap.fromTo(
        photo.current,
        { yPercent: -12 },
        { yPercent: 12, ease: 'none', scrollTrigger: { trigger: root.current, start: 'top bottom', end: 'bottom top', scrub: true } },
      )
    })
    return () => ctx.revert()
  }, [])

  return (
    <section ref={root} className="relative overflow-hidden bg-black text-white">
      <div ref={photo} className="absolute inset-x-0 -top-[15%] h-[130%] opacity-55">
        <Img src={settings.reserve_image} alt="" className="h-full w-full object-cover" />
      </div>
      <div className="absolute inset-0 bg-gradient-to-t from-black via-black/30 to-black/50" />
      <div className="wrap relative flex min-h-[80vh] flex-col items-center justify-center py-28 text-center">
        <MaskText text="Your table is waiting" className="text-[clamp(3rem,9vw,8.5rem)] leading-[1]" />
        <div className="mt-8 h-px w-24 bg-gold" />
        <p className="mt-8 max-w-md text-xl text-white/80">{settings.opening_hours}. Tell us the day and how many of you are coming.</p>
        <Link to="/reservation" className="btn btn-gold mt-10 px-12 py-5">Book a table</Link>
      </div>
    </section>
  )
}

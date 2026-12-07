import { useEffect, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { Search } from 'lucide-react'
import { api } from '../api/client'
import ProductCard from '../components/ProductCard'
import { Empty, Loader, PageHeader } from '../components/ui'

export default function Menu() {
  const [params, setParams] = useSearchParams()
  const category = params.get('category') || ''
  const sort = params.get('sort') || 'latest'
  const [search, setSearch] = useState(params.get('search') || '')
  const [categories, setCategories] = useState([])
  const [products, setProducts] = useState(null)

  useEffect(() => {
    api.get('/categories').then(setCategories).catch(() => {})
  }, [])

  // Reload dishes whenever a filter changes (search waits until typing stops).
  useEffect(() => {
    const t = setTimeout(() => {
      api
        .get('/products', { category: category || undefined, sort, search: search || undefined })
        .then(setProducts)
        .catch(() => setProducts([]))
    }, 250)
    return () => clearTimeout(t)
  }, [category, sort, search])

  const update = (key, value) => {
    const next = new URLSearchParams(params)
    value ? next.set(key, value) : next.delete(key)
    setParams(next, { replace: true })
  }

  const chip = (active) =>
    `shrink-0 cursor-pointer border px-4 py-2 text-sm font-medium transition ${
      active ? 'border-ink bg-ink text-white' : 'border-ink/15 bg-white hover:border-ink'
    }`

  return (
    <>
      <PageHeader title="Our menu" text="Everything is cooked to order. Pick a category or search for a dish." />
      <div className="wrap py-10">
        <div className="mb-6 flex flex-col gap-3 sm:flex-row">
          <div className="relative flex-1">
            <Search className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-muted" />
            <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search dishes…" className="input pl-11" />
          </div>
          <select value={sort} onChange={(e) => update('sort', e.target.value)} className="input sm:w-52">
            <option value="latest">Newest first</option>
            <option value="rating">Top rated</option>
            <option value="price_asc">Price: low to high</option>
            <option value="price_desc">Price: high to low</option>
          </select>
        </div>

        <div className="mb-12 flex gap-2 overflow-x-auto pb-1">
          <button className={chip(!category)} onClick={() => update('category', '')}>All</button>
          {categories.map((c) => (
            <button key={c.id} className={chip(String(c.id) === category)} onClick={() => update('category', String(c.id))}>
              {c.name}
            </button>
          ))}
        </div>

        {!products ? (
          <Loader />
        ) : products.length === 0 ? (
          <Empty icon={Search} title="No dishes found" text="Try a different category or search word." />
        ) : (
          <div className="grid grid-cols-2 gap-x-5 gap-y-14 lg:grid-cols-3 lg:gap-x-10 lg:gap-y-20">
            {products.map((p) => <ProductCard key={p.id} product={p} />)}
          </div>
        )}
      </div>
    </>
  )
}

import { Link } from 'react-router-dom'
import { Plus, Star } from 'lucide-react'
import { useCart } from '../context/CartContext'
import { money } from '../utils/format'
import { unitPrice } from '../utils/pricing'
import { Img } from './ui'

// A dish as a tall magazine photo. On desktop the "Add to cart" bar
// slides up over the photo on hover; on phones it is always visible.
export default function ProductCard({ product, className = '' }) {
  const { add } = useCart()
  const onSale = Number(product.discount_price) > 0

  return (
    <article className={`group flex flex-col ${className}`}>
      <div className="relative overflow-hidden bg-soft">
        <Link to={`/menu/${product.id}`} tabIndex={-1} aria-hidden="true">
          <Img
            src={product.image}
            alt=""
            className="aspect-[4/5] w-full object-cover transition-transform duration-[1400ms] ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-[1.07]"
          />
        </Link>
        {onSale && (
          <span className="absolute left-0 top-5 bg-gold px-3 py-1.5 text-xs font-semibold text-ink">
            Save {money(product.price - product.discount_price)}
          </span>
        )}
        <button
          onClick={() => add(product)}
          aria-label={`Add ${product.name} to cart`}
          className="absolute inset-x-0 bottom-0 flex h-12 cursor-pointer items-center justify-center gap-2 bg-ink text-sm font-medium tracking-wide text-white transition-[transform,background-color,color] duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] hover:bg-gold hover:text-ink focus-visible:translate-y-0 lg:translate-y-full lg:group-hover:translate-y-0"
        >
          <Plus className="h-4 w-4" /> Add to cart
        </button>
      </div>

      <div className="mt-5 flex items-start justify-between gap-4">
        <Link to={`/menu/${product.id}`} className="font-display text-[1.45rem] leading-[1.15]">
          <span className="link-line pb-0.5">{product.name}</span>
        </Link>
        <span className="shrink-0 pt-0.5 text-right font-display text-xl">
          {money(unitPrice(product))}
          {onSale && <span className="block font-sans text-sm text-muted line-through">{money(product.price)}</span>}
        </span>
      </div>
      <div className="mt-1.5 flex items-center gap-3 text-sm text-muted">
        <span>{product.category?.name}</span>
        {product.rating_count > 0 && (
          <span className="flex items-center gap-1 text-ink">
            <Star className="h-3.5 w-3.5 fill-gold text-gold" /> {product.rating_avg}
          </span>
        )}
      </div>
      <p className="mt-2 line-clamp-2 text-[15px] text-muted">{product.description}</p>
    </article>
  )
}

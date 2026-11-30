import React, { useContext, useState } from 'react'
import { ShopContext } from '../context/ShopContext'
import { Link } from 'react-router-dom'
import { colorHex } from '../assets/colors'

const WISHLIST_KEY = 'wishlist'
const readWishlist = () => {
  try { return JSON.parse(localStorage.getItem(WISHLIST_KEY)) || [] } catch { return [] }
}

const ProductItem = ({ id, image, name, price, rating = 0, reviewCount = 0, bestseller = false, description = '', mrp, colors = [], className = '' }) => {
  const { currency } = useContext(ShopContext)
  const [liked, setLiked] = useState(() => readWishlist().includes(id))

  const toggleWishlist = (e) => {
    e.preventDefault()   // don't open the product page
    e.stopPropagation()
    const list = readWishlist()
    const next = list.includes(id) ? list.filter(x => x !== id) : [...list, id]
    localStorage.setItem(WISHLIST_KEY, JSON.stringify(next))
    setLiked(next.includes(id))
  }

  const hasMrp = Number(mrp) > Number(price)
  const discount = hasMrp ? Math.round((1 - price / mrp) * 100) : 0

  return (
    <Link to={`/product/${id}`} className={`group flex flex-col text-gray-800 hover:text-gray-800 ${className}`}>
      {/* Image */}
      <div className="relative w-full aspect-[3/4] overflow-hidden rounded-xl bg-[#f4f2ee]">
        <img
          src={image[0]}
          alt={name}
          loading="lazy"
          className="h-full w-full object-cover object-top transition-transform duration-500 ease-out group-hover:scale-105"
        />

        {bestseller && (
          <span className="absolute left-0 top-2.5 rounded-r bg-secondary px-2 py-0.5 text-[10px] font-semibold tracking-wider text-white">
            BESTSELLER
          </span>
        )}

        <button
          type="button"
          onClick={toggleWishlist}
          aria-label={liked ? 'Remove from wishlist' : 'Add to wishlist'}
          aria-pressed={liked}
          className="absolute right-2 top-2 grid h-8 w-8 place-items-center rounded-full !bg-white/90 shadow-sm transition hover:scale-110"
        >
          <svg viewBox="0 0 24 24" width="16" height="16" fill={liked ? '#B22222' : 'none'} stroke="#B22222" strokeWidth="2" strokeLinejoin="round">
            <path d="M12 20.5s-7.5-4.6-9.3-9.2C1.4 8 3.6 4.5 7.1 4.5c2 0 3.6 1.1 4.9 2.8 1.3-1.7 2.9-2.8 4.9-2.8 3.5 0 5.7 3.5 4.4 6.8-1.8 4.6-9.3 9.2-9.3 9.2z" />
          </svg>
        </button>

        {rating > 0 && (
          <span
            className="absolute bottom-2 left-2 flex items-center gap-1.5 rounded-md bg-white/95 px-1.5 py-0.5 text-xs font-semibold shadow-sm"
            aria-label={`Rated ${Number(rating).toFixed(1)} out of 5 from ${reviewCount} reviews`}
          >
            <span>{Number(rating).toFixed(1)}</span>
            <svg viewBox="0 0 20 20" width="12" height="12" fill="#f5a623" aria-hidden="true">
              <path d="M10 1.2l2.7 5.8 6.3.7-4.7 4.3 1.3 6.3L10 15.1l-5.6 3.2 1.3-6.3L1 7.7l6.3-.7z" />
            </svg>
            {reviewCount > 0 && (
              <>
                <span className="h-2.5 w-px bg-gray-300" />
                <span className="font-medium text-gray-500">{Number(reviewCount).toLocaleString('en-IN')}</span>
              </>
            )}
          </span>
        )}
      </div>

      {/* Details */}
      <div className="flex flex-col gap-0.5 px-0.5 pt-2">
        <p className="truncate text-[13px] font-semibold sm:text-sm" title={name}>{name}</p>
        {description && (
          <p className="truncate text-xs text-gray-500 sm:text-[13px]">{description}</p>
        )}
        <div className="mt-0.5 flex flex-wrap items-baseline gap-x-1.5">
          <span className="text-[15px] font-semibold sm:text-base">{currency}{price}</span>
          {hasMrp && (
            <>
              <span className="text-xs text-gray-400 line-through">{currency}{mrp}</span>
              <span className="text-xs font-semibold text-green-700">({discount}% off)</span>
            </>
          )}
        </div>
        {colors.length > 0 && (
          <div className="mt-1.5 flex items-center gap-1.5" aria-label={`Available in ${colors.join(', ')}`}>
            {colors.slice(0, 4).map(c => (
              <span
                key={c}
                title={c}
                className="h-3.5 w-3.5 rounded-full border border-black/15"
                style={{ backgroundColor: colorHex(c) }}
              />
            ))}
            {colors.length > 4 && <span className="text-[11px] text-gray-500">+{colors.length - 4}</span>}
          </div>
        )}
      </div>
    </Link>
  )
}

export default ProductItem

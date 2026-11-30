import React, { useContext, useMemo } from 'react'
import { Link } from 'react-router-dom'
import { ShopContext } from '../context/ShopContext'
import Title from '../components/Title'
import CartTotal from '../components/CartTotal'
import { FREE_SHIPPING_MIN } from '../assets/shipping'

const MAX_QTY = 10
const inr = (n) => Number(n).toLocaleString('en-IN')

const TruckIcon = (props) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" {...props}>
    <path d="M3 6h11v10H3zM14 9h4l3 3v4h-7" /><circle cx="7" cy="17.5" r="1.8" /><circle cx="17.5" cy="17.5" r="1.8" />
  </svg>
)

// Progress towards free delivery.
const FreeShippingBar = ({ subtotal, currency }) => {
  const remaining = Math.max(FREE_SHIPPING_MIN - subtotal, 0)
  const pct = Math.min((subtotal / FREE_SHIPPING_MIN) * 100, 100)
  const unlocked = remaining === 0

  return (
    <div className={`rounded-xl border p-4 ${unlocked ? 'border-green-200 bg-green-50' : 'border-gray-200 bg-white'}`}>
      <div className="flex items-center gap-3">
        <span className={`grid h-9 w-9 shrink-0 place-items-center rounded-full ${unlocked ? 'bg-green-600 text-white' : 'bg-secondary/10 text-secondary'}`}>
          <TruckIcon className="h-5 w-5" />
        </span>
        <p className="text-sm text-gray-800">
          {unlocked ? (
            <><b className="text-green-700">You&apos;ve unlocked FREE delivery!</b> No delivery charges on this order.</>
          ) : (
            <>Add <b>{currency}{inr(remaining)}</b> more to get <b className="text-green-700">FREE delivery</b></>
          )}
        </p>
      </div>
      <div
        className="mt-3 h-2 overflow-hidden rounded-full bg-gray-200"
        role="progressbar"
        aria-valuemin={0}
        aria-valuemax={FREE_SHIPPING_MIN}
        aria-valuenow={Math.min(subtotal, FREE_SHIPPING_MIN)}
        aria-label="Progress to free delivery"
      >
        <div
          className={`h-full rounded-full transition-all duration-500 ${unlocked ? 'bg-green-600' : 'bg-secondary'}`}
          style={{ width: `${pct}%` }}
        />
      </div>
    </div>
  )
}

const Cart = () => {
  const { products, currency, cartItems, updateQuantity, navigate, getCartAmount } = useContext(ShopContext)

  // One line per product + size with a quantity above 0.
  const lines = useMemo(() => {
    const out = []
    for (const id in cartItems) {
      const product = products.find(p => p._id === id)
      if (!product) continue
      for (const size in cartItems[id]) {
        const quantity = cartItems[id][size]
        if (quantity > 0) out.push({ id, size, quantity, product })
      }
    }
    return out
  }, [cartItems, products])

  const subtotal = getCartAmount()

  if (products.length > 0 && lines.length === 0) {
    return (
      <div className="border-t pt-14 pb-24 text-center">
        <div className="mx-auto grid h-20 w-20 place-items-center rounded-full bg-white text-secondary shadow-sm">
          <svg viewBox="0 0 24 24" className="h-9 w-9" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <path d="M6 7h12l1 13H5z" /><path d="M9 7a3 3 0 0 1 6 0" />
          </svg>
        </div>
        <h1 className="mt-5 text-2xl font-semibold text-gray-900">Your cart is empty</h1>
        <p className="mt-2 text-gray-600">Looks like you haven&apos;t added anything yet.</p>
        <Link to="/collection" className="mt-6 inline-block rounded-full bg-black px-8 py-3 text-sm font-semibold !text-white hover:bg-gray-800">
          Start Shopping
        </Link>
      </div>
    )
  }

  return (
    <div className="border-t pt-10 sm:pt-14 pb-16">
      <div className="flex flex-wrap items-end justify-between gap-2 text-2xl">
        <Title text1={'YOUR'} text2={'CART'} />
        <p className="mb-3 text-sm text-gray-500">{lines.length} {lines.length === 1 ? 'product' : 'products'}</p>
      </div>

      <div className="mt-2 grid gap-6 lg:grid-cols-[minmax(0,1fr)_360px] lg:gap-10">
        {/* Items */}
        <div className="flex flex-col gap-4">
          <FreeShippingBar subtotal={subtotal} currency={currency} />

          <ul className="flex flex-col gap-3">
            {lines.map(({ id, size, quantity, product }) => {
              const hasMrp = product.mrp > product.price
              return (
                <li key={`${id}-${size}`} className="flex gap-4 rounded-xl border border-gray-200 bg-white p-3 sm:p-4">
                  <Link to={`/product/${id}`} className="shrink-0">
                    <img
                      src={product.image[0]}
                      alt={product.name}
                      className="h-28 w-20 sm:h-32 sm:w-24 rounded-lg bg-[#f4f2ee] object-cover object-top"
                    />
                  </Link>

                  <div className="flex min-w-0 flex-1 flex-col">
                    <div className="flex items-start justify-between gap-3">
                      <div className="min-w-0">
                        <Link to={`/product/${id}`} className="line-clamp-2 text-sm sm:text-base font-medium !text-gray-900 hover:!text-secondary">
                          {product.name}
                        </Link>
                        <p className="mt-1 text-xs sm:text-sm text-gray-500">
                          Size: <span className="font-medium text-gray-800">{size}</span>
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => updateQuantity(id, size, 0)}
                        aria-label={`Remove ${product.name} (size ${size}) from cart`}
                        className="grid h-9 w-9 shrink-0 place-items-center rounded-full !bg-transparent !text-gray-500 hover:!bg-red-50 hover:!text-secondary"
                      >
                        <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                          <path d="M4 7h16M10 11v6M14 11v6M6 7l1 13h10l1-13M9 7V4h6v3" />
                        </svg>
                      </button>
                    </div>

                    <div className="mt-auto flex flex-wrap items-end justify-between gap-3 pt-3">
                      {/* Quantity stepper */}
                      <div className="inline-flex items-center rounded-full border border-gray-300 bg-white">
                        <button
                          type="button"
                          onClick={() => updateQuantity(id, size, quantity - 1)}
                          disabled={quantity <= 1}
                          aria-label="Decrease quantity"
                          className="grid h-8 w-8 place-items-center rounded-full !bg-transparent !text-gray-800 text-lg disabled:!text-gray-300 disabled:cursor-not-allowed"
                        >
                          −
                        </button>
                        <span className="w-8 text-center text-sm font-semibold" aria-live="polite">{quantity}</span>
                        <button
                          type="button"
                          onClick={() => updateQuantity(id, size, quantity + 1)}
                          disabled={quantity >= MAX_QTY}
                          aria-label="Increase quantity"
                          className="grid h-8 w-8 place-items-center rounded-full !bg-transparent !text-gray-800 text-lg disabled:!text-gray-300 disabled:cursor-not-allowed"
                        >
                          +
                        </button>
                      </div>

                      {/* Line price */}
                      <div className="text-right">
                        <p className="text-base font-semibold text-gray-900">{currency}{inr(product.price * quantity)}</p>
                        <p className="text-xs text-gray-500">
                          {quantity > 1 && <span>{currency}{inr(product.price)} each</span>}
                          {quantity > 1 && hasMrp && ' · '}
                          {hasMrp && (
                            <span className="text-green-700 font-medium">
                              {Math.round((1 - product.price / product.mrp) * 100)}% off <span className="line-through text-gray-400 font-normal">{currency}{inr(product.mrp * quantity)}</span>
                            </span>
                          )}
                        </p>
                      </div>
                    </div>
                  </div>
                </li>
              )
            })}
          </ul>

          <Link to="/collection" className="self-start text-sm font-medium !text-secondary hover:underline">
            ← Continue shopping
          </Link>
        </div>

        {/* Summary */}
        <aside className="lg:sticky lg:top-6 h-fit rounded-xl border border-gray-200 bg-white p-5 sm:p-6">
          <CartTotal />
          <button
            type="button"
            onClick={() => navigate('/place-order')}
            disabled={lines.length === 0}
            className="mt-6 w-full rounded-full !bg-black py-3.5 text-sm font-semibold !text-white transition-colors hover:!bg-secondary disabled:opacity-50"
          >
            Proceed to Checkout
          </button>
          <ul className="mt-5 flex flex-col gap-2 text-xs text-gray-500">
            <li className="flex items-center gap-2">
              <svg viewBox="0 0 24 24" className="h-4 w-4 shrink-0 text-gray-600" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <rect x="5" y="11" width="14" height="9" rx="2" /><path d="M8 11V8a4 4 0 0 1 8 0v3" /><path d="M12 15v2" />
              </svg>
              Secure checkout · COD, cards & UPI
            </li>
            <li className="flex items-center gap-2">
              <svg viewBox="0 0 24 24" className="h-4 w-4 shrink-0 text-gray-600" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <path d="M9 14 4 9l5-5" /><path d="M4 9h11a5 5 0 0 1 0 10h-3" />
              </svg>
              Easy 7-day returns & exchanges
            </li>
          </ul>
        </aside>
      </div>
    </div>
  )
}

export default Cart

import React, { useContext } from 'react'
import { ShopContext } from '../context/ShopContext'
import { FREE_SHIPPING_MIN } from '../assets/shipping'

const inr = (n) => Number(n).toLocaleString('en-IN')

// Order summary used on the cart and checkout pages.
const CartTotal = ({ title = 'Order Summary' }) => {
  const { currency, getCartAmount, getDeliveryFee, getCartCount, cartItems, products } = useContext(ShopContext)

  const subtotal = getCartAmount()
  const delivery = getDeliveryFee()
  const total = subtotal === 0 ? 0 : subtotal + delivery
  const count = getCartCount()

  // Savings vs M.R.P. across the cart
  let savings = 0
  for (const id in cartItems) {
    const product = products.find(p => p._id === id)
    if (!product || !(product.mrp > product.price)) continue
    for (const size in cartItems[id]) {
      savings += (product.mrp - product.price) * (cartItems[id][size] || 0)
    }
  }

  return (
    <div className="w-full">
      <h2 className="text-lg font-semibold text-gray-900">{title}</h2>

      <dl className="mt-4 flex flex-col gap-3 text-sm text-gray-700">
        <div className="flex justify-between">
          <dt>Subtotal ({count} {count === 1 ? 'item' : 'items'})</dt>
          <dd className="font-medium text-gray-900">{currency}{inr(subtotal)}</dd>
        </div>

        {savings > 0 && (
          <div className="flex justify-between text-green-700">
            <dt>You save on M.R.P.</dt>
            <dd className="font-medium">−{currency}{inr(savings)}</dd>
          </div>
        )}

        <div className="flex justify-between">
          <dt>
            Delivery
            {delivery > 0 && (
              <span className="block text-xs text-gray-500">Free on orders of {currency}{inr(FREE_SHIPPING_MIN)}+</span>
            )}
          </dt>
          <dd className={delivery === 0 && subtotal > 0 ? 'font-semibold text-green-700' : 'font-medium text-gray-900'}>
            {subtotal === 0 ? '—' : delivery === 0 ? 'FREE' : `${currency}${inr(delivery)}`}
          </dd>
        </div>

        <div className="mt-1 flex items-baseline justify-between border-t border-gray-200 pt-4">
          <dt className="text-base font-semibold text-gray-900">Total</dt>
          <dd className="text-xl font-bold text-gray-900">{currency}{inr(total)}</dd>
        </div>
        <p className="-mt-2 text-xs text-gray-500">Inclusive of all taxes</p>
      </dl>
    </div>
  )
}

export default CartTotal

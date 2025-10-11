import React, { useContext } from 'react'
import { ShopContext } from '../context/ShopContext'
import { Link } from 'react-router-dom'
import { assets } from '../assets/assets'

const ProductItem = ({ id, image, name, price, mrp, discount, rating }) => {
  const { currency } = useContext(ShopContext)

  const renderStars = (rating = 0) => {
    const stars = []
    for (let i = 1; i <= 5; i++) {
      if (rating >= i) {
        stars.push(<span key={i} className="text-orange-400 text-base">&#9733;</span>)
      } else if (rating >= i - 0.5) {
        stars.push(
          <span key={i} className="text-orange-400 text-base">
            <svg width="16" height="16" viewBox="0 0 20 20" fill="currentColor" style={{display: 'inline', verticalAlign: 'middle'}}>
              <defs>
                <linearGradient id={`half${i}`}>
                  <stop offset="50%" stopColor="currentColor"/>
                  <stop offset="50%" stopColor="white"/>
                </linearGradient>
              </defs>
              <polygon points="10,1.5 12.8,7.6 19.4,8.2 14.1,12.8 15.7,19.2 10,15.8 4.3,19.2 5.9,12.8 0.6,8.2 7.2,7.6" fill={`url(#half${i})`} stroke="currentColor" strokeWidth="1"/>
            </svg>
          </span>
        )
      } else {
        stars.push(<span key={i} className="text-gray-300 text-base">&#9733;</span>)
      }
    }
    return stars
  }

  return (
    <Link className='text-gray-700 cursor-pointer' to={`/product/${id}`}>
      {/* Image Container */}
      <div className="w-full h-64 md:h-72 flex items-center justify-center overflow-hidden bg-gray-50 rounded-lg">
        <img
          src={image[0]}
          alt={name}
          className="max-w-full max-h-full object-contain transition-transform duration-300 ease-in-out hover:scale-105"
        />
      </div>

      {/* Product Name */}
      <p className='pt-3 pb-1 text-sm'>{name}</p>

      {/* Ratings */}
      <div className="flex items-center pb-1">
        {renderStars(rating)}
      </div>

      {/* Price and Discount */}
      <div className="flex items-center gap-2">
        <span className="text-lg font-bold">{currency}{price}</span>
        {mrp && (
          <span className="text-sm line-through text-gray-400">M.R.P: {currency}{mrp}</span>
        )}
        {discount && (
          <span className="text-sm text-green-600 font-semibold">({discount}% off)</span>
        )}
      </div>
    </Link>
  )
}

export default ProductItem

import React from 'react'

// Five-point star path in a 20x20 box.
const STAR_PATH = 'M10 1.2l2.7 5.8 6.3.7-4.7 4.3 1.3 6.3L10 15.1l-5.6 3.2 1.3-6.3L1 7.7l6.3-.7z'

const Star = ({ fill, size }) => (
  <span className="relative inline-block shrink-0" style={{ width: size, height: size }}>
    {/* empty star */}
    <svg viewBox="0 0 20 20" width={size} height={size} className="absolute inset-0 text-gray-300" aria-hidden="true">
      <path d={STAR_PATH} fill="currentColor" />
    </svg>
    {/* filled part, clipped to the exact fraction */}
    <span className="absolute inset-y-0 left-0 overflow-hidden" style={{ width: `${fill * 100}%` }}>
      <svg viewBox="0 0 20 20" width={size} height={size} className="text-amber-400" aria-hidden="true">
        <path d={STAR_PATH} fill="currentColor" />
      </svg>
    </span>
  </span>
)

/**
 * Read-only star rating that renders fractional values precisely (e.g. 4.3 -> 4 full stars + 30% of the 5th).
 * Props: value (0-5), size (px), showValue (print "4.3"), count (print "(128)"), max.
 */
const StarRating = ({ value = 0, max = 5, size = 16, showValue = false, count, className = '', valueClassName = '' }) => {
  const rating = Math.min(Math.max(Number(value) || 0, 0), max)
  const hasRating = rating > 0

  return (
    <div
      className={`inline-flex items-center gap-1.5 ${className}`}
      role="img"
      aria-label={hasRating ? `Rated ${rating.toFixed(1)} out of ${max}` : 'No ratings yet'}
    >
      <span className="inline-flex items-center gap-[2px]">
        {Array.from({ length: max }, (_, i) => (
          <Star key={i} size={size} fill={Math.min(Math.max(rating - i, 0), 1)} />
        ))}
      </span>
      {showValue && hasRating && (
        <span className={`font-semibold text-gray-800 leading-none ${valueClassName}`}>{rating.toFixed(1)}</span>
      )}
      {count !== undefined && (
        <span className="text-gray-500 leading-none">({Number(count).toLocaleString('en-IN')})</span>
      )}
    </div>
  )
}

export default StarRating

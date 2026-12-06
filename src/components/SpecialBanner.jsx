import { useState, useEffect } from 'react'
import { formatCountdown } from '../features.js'

export default function SpecialBanner({ specialItem, onAdd }) {
  const [timeLeft, setTimeLeft] = useState(() =>
    formatCountdown(specialItem?.specialEndsAt),
  )

  // Personal Feature (Digit 5): Live countdown from Firestore specialEndsAt Timestamp
  useEffect(() => {
    const timerId = setInterval(() => {
      setTimeLeft(formatCountdown(specialItem?.specialEndsAt))
    }, 1000)

    return () => clearInterval(timerId)
  }, [specialItem?.specialEndsAt])

  if (!specialItem) return null

  return (
    <div className="special-banner">
      <div className="special-banner-header">
        <span className="special-tag">⭐ Today&apos;s Daily Special</span>
        <span className="special-countdown">⏳ Ends in: {timeLeft}</span>
      </div>
      <div className="special-content">
        <div className="special-details">
          <h3 className="special-name">{specialItem.name}</h3>
          <p className="special-desc">{specialItem.description}</p>
          <div className="special-pricing">
            <span className="category-tag">{specialItem.category}</span>
            <span className="special-price">RM {specialItem.price.toFixed(2)}</span>
          </div>
        </div>
        <button
          type="button"
          className="btn-add special-btn"
          disabled={!specialItem.available}
          onClick={() => onAdd(specialItem)}
        >
          {specialItem.available ? 'Add special to cart' : 'Sold out'}
        </button>
      </div>
    </div>
  )
}

import { FaStar, FaStarHalfAlt, FaRegStar } from 'react-icons/fa'

export default function StarRating({ rating = 0, show = true, count }) {
  const stars = Array.from({ length: 5 }, (_, i) => {
    const value = i + 1
    if (rating >= value) return <FaStar key={i} className="text-copper" />
    if (rating >= value - 0.5) return <FaStarHalfAlt key={i} className="text-copper" />
    return <FaRegStar key={i} className="text-copper/40" />
  })

  return (
    <div className="flex items-center gap-1 text-sm">
      <div className="flex gap-0.5">{stars}</div>
      {show && (
        <span className="text-steel dark:text-mist/70">
          {rating.toFixed(1)}
          {count != null ? ` (${count})` : ''}
        </span>
      )}
    </div>
  )
}

import { useRef, useState } from 'react'
import { FaExpand, FaTimes, FaSyncAlt, FaChevronLeft, FaChevronRight } from 'react-icons/fa'

export default function ProductGallery({ images = [], name = '' }) {
  const [active, setActive] = useState(0)
  const [fullscreen, setFullscreen] = useState(false)
  const [show360, setShow360] = useState(false)
  const [origin, setOrigin] = useState({ x: 50, y: 50 })
  const thumbRef = useRef(null)

  const safeImages = images.length ? images : ['/images/placeholder.svg']
  const current = safeImages[Math.min(active, safeImages.length - 1)]

  const onMouseMove = (e) => {
    const rect = e.currentTarget.getBoundingClientRect()
    const x = ((e.clientX - rect.left) / rect.width) * 100
    const y = ((e.clientY - rect.top) / rect.height) * 100
    setOrigin({ x, y })
  }

  const scrollThumbs = (dir) => {
    if (!thumbRef.current) return
    thumbRef.current.scrollBy({ left: dir * 120, behavior: 'smooth' })
  }

  const prev = () => setActive((i) => (i - 1 + safeImages.length) % safeImages.length)
  const next = () => setActive((i) => (i + 1) % safeImages.length)

  return (
    <div>
      <div className="overflow-hidden rounded-xl border border-ink/10 bg-white dark:border-sand/10 dark:bg-ink-soft">
        {show360 ? (
          <div className="flex aspect-square flex-col items-center justify-center gap-3 bg-sand/40 p-6 text-center dark:bg-ink/40">
            <FaSyncAlt className="text-4xl text-copper" aria-hidden />
            <p className="font-display text-xl font-semibold text-ink dark:text-sand">360° view</p>
            <p className="max-w-xs text-sm text-steel">360° preview coming soon</p>
            <button type="button" className="btn-secondary" onClick={() => setShow360(false)}>
              Back to photos
            </button>
          </div>
        ) : (
          <div
            className="group relative aspect-square cursor-zoom-in overflow-hidden"
            onMouseMove={onMouseMove}
            onClick={() => setFullscreen(true)}
            role="button"
            tabIndex={0}
            aria-label={`View ${name} fullscreen`}
            onKeyDown={(e) => {
              if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault()
                setFullscreen(true)
              }
            }}
          >
            <img
              src={current}
              alt={name}
              className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-150"
              style={{ transformOrigin: `${origin.x}% ${origin.y}%` }}
            />
            <div className="absolute bottom-3 right-3 flex gap-2">
              <button
                type="button"
                className="rounded-md bg-white/95 p-2 text-ink shadow dark:bg-ink dark:text-sand"
                onClick={(e) => {
                  e.stopPropagation()
                  setShow360(true)
                }}
                aria-label="Open 360 degree view"
              >
                <FaSyncAlt />
              </button>
              <button
                type="button"
                className="rounded-md bg-white/95 p-2 text-ink shadow dark:bg-ink dark:text-sand"
                onClick={(e) => {
                  e.stopPropagation()
                  setFullscreen(true)
                }}
                aria-label="Open fullscreen gallery"
              >
                <FaExpand />
              </button>
            </div>
          </div>
        )}
      </div>

      <div className="relative mt-3">
        <button
          type="button"
          className="absolute left-0 top-1/2 z-10 -translate-y-1/2 rounded-full bg-white/90 p-2 shadow dark:bg-ink md:hidden"
          onClick={() => scrollThumbs(-1)}
          aria-label="Scroll thumbnails left"
        >
          <FaChevronLeft />
        </button>
        <div
          ref={thumbRef}
          className="flex gap-3 overflow-x-auto scroll-smooth px-8 pb-1 md:grid md:grid-cols-5 md:overflow-visible md:px-0"
          style={{ WebkitOverflowScrolling: 'touch' }}
        >
          {safeImages.map((src, i) => (
            <button
              key={`${src}-${i}`}
              type="button"
              onClick={() => {
                setActive(i)
                setShow360(false)
              }}
              aria-label={`Show image ${i + 1}`}
              aria-pressed={active === i}
              className={`h-20 w-20 shrink-0 overflow-hidden rounded-lg border-2 md:h-auto md:w-full ${
                active === i && !show360 ? 'border-copper' : 'border-transparent opacity-80 hover:opacity-100'
              }`}
            >
              <img src={src} alt="" className="aspect-square w-full object-cover" />
            </button>
          ))}
        </div>
        <button
          type="button"
          className="absolute right-0 top-1/2 z-10 -translate-y-1/2 rounded-full bg-white/90 p-2 shadow dark:bg-ink md:hidden"
          onClick={() => scrollThumbs(1)}
          aria-label="Scroll thumbnails right"
        >
          <FaChevronRight />
        </button>
      </div>

      {fullscreen && (
        <div
          className="fixed inset-0 z-[80] flex items-center justify-center bg-ink/90 p-4"
          role="dialog"
          aria-modal="true"
          aria-label="Fullscreen product image"
        >
          <button
            type="button"
            className="absolute right-4 top-4 rounded-full bg-white/10 p-3 text-white"
            onClick={() => setFullscreen(false)}
            aria-label="Close fullscreen"
          >
            <FaTimes />
          </button>
          <button
            type="button"
            className="absolute left-4 top-1/2 -translate-y-1/2 rounded-full bg-white/10 p-3 text-white"
            onClick={prev}
            aria-label="Previous image"
          >
            <FaChevronLeft />
          </button>
          <img src={current} alt={name} className="max-h-[85vh] max-w-full object-contain" />
          <button
            type="button"
            className="absolute right-4 top-1/2 -translate-y-1/2 rounded-full bg-white/10 p-3 text-white"
            onClick={next}
            aria-label="Next image"
          >
            <FaChevronRight />
          </button>
        </div>
      )}
    </div>
  )
}

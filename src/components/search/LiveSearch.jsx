import { useEffect, useRef, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { FaMicrophone, FaSearch, FaTimes } from 'react-icons/fa'
import { toast } from 'react-toastify'
import { products as seedProducts } from '../../data/products'
import { POPULAR_SEARCHES, STORAGE_KEYS } from '../../constants'
import { highlightMatch } from '../../utils/productFilters'
import { useDebounce } from '../../hooks/useDebounce'
import { formatPrice } from '../../utils/format'
import { loadJSON, saveJSON } from '../../utils/storage'
import { productDb } from '../../services/supabase'

function HighlightedText({ text, query }) {
  const parts = highlightMatch(text, query)
  if (typeof parts === 'string') return parts
  return (
    <>
      {parts.before}
      <mark className="rounded-sm bg-copper/25 px-0.5 text-inherit">{parts.match}</mark>
      {parts.after}
    </>
  )
}

export default function LiveSearch({ onClose, compact }) {
  const [query, setQuery] = useState('')
  const [history, setHistory] = useState(() => loadJSON(STORAGE_KEYS.searchHistory, []) || [])
  const debounced = useDebounce(query, 250)
  const [suggestions, setSuggestions] = useState([])
  const popularProducts = seedProducts.filter((p) => p.popular).slice(0, 4)
  const navigate = useNavigate()
  const inputRef = useRef(null)

  useEffect(() => {
    inputRef.current?.focus()
  }, [])

  useEffect(() => {
    let cancelled = false
    productDb.searchSuggestions(debounced, 6).then((rows) => {
      if (!cancelled) setSuggestions(rows)
    })
    return () => {
      cancelled = true
    }
  }, [debounced])

  const submit = (q = query) => {
    const value = q.trim()
    if (!value) return
    const next = [value, ...history.filter((h) => h !== value)].slice(0, 8)
    setHistory(next)
    saveJSON(STORAGE_KEYS.searchHistory, next)
    navigate(`/search?q=${encodeURIComponent(value)}`)
    onClose?.()
  }

  const onVoiceSearch = () => {
    toast.info('Voice search coming soon')
  }

  return (
    <div className={`relative ${compact ? 'w-full' : 'w-full max-w-xl'}`}>
      <div className="flex items-center gap-2 rounded-md border border-ink/15 bg-white/90 px-3 py-2 dark:border-sand/20 dark:bg-ink-soft">
        <FaSearch className="text-steel" />
        <input
          ref={inputRef}
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          onKeyDown={(e) => e.key === 'Enter' && submit()}
          placeholder="Search products, brands, SKU..."
          className="w-full bg-transparent text-sm outline-none"
        />
        {query && (
          <button type="button" onClick={() => setQuery('')} aria-label="Clear">
            <FaTimes className="text-steel" />
          </button>
        )}
        <button
          type="button"
          onClick={onVoiceSearch}
          aria-label="Voice search"
          className="text-steel hover:text-copper"
          title="Voice search"
        >
          <FaMicrophone />
        </button>
      </div>

      {(query || history.length > 0) && (
        <div className="absolute z-50 mt-2 w-full overflow-hidden rounded-xl border border-ink/10 bg-white shadow-xl dark:border-sand/15 dark:bg-ink-soft">
          {query && suggestions.length > 0 && (
            <ul className="max-h-72 overflow-auto py-2">
              {suggestions.map((p) => (
                <li key={p.id}>
                  <Link
                    to={`/product/${p.slug}`}
                    onClick={onClose}
                    className="flex items-center gap-3 px-4 py-2 hover:bg-sand/80 dark:hover:bg-ink"
                  >
                    <img src={p.images[0]} alt="" className="h-10 w-10 rounded object-cover" />
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-medium">
                        <HighlightedText text={p.name} query={debounced} />
                      </p>
                      <p className="text-xs text-steel">{formatPrice(p.price)}</p>
                    </div>
                  </Link>
                </li>
              ))}
            </ul>
          )}
          {query && suggestions.length === 0 && (
            <div className="p-4">
              <p className="text-center text-sm text-steel">No results for “{query}”</p>
              {popularProducts.length > 0 && (
                <div className="mt-4">
                  <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-steel">
                    Popular products
                  </p>
                  <ul className="space-y-1">
                    {popularProducts.map((p) => (
                      <li key={p.id}>
                        <Link
                          to={`/product/${p.slug}`}
                          onClick={onClose}
                          className="flex items-center gap-3 rounded-lg px-2 py-2 hover:bg-sand/80 dark:hover:bg-ink"
                        >
                          <img src={p.images[0]} alt="" className="h-10 w-10 rounded object-cover" />
                          <div className="min-w-0 flex-1">
                            <p className="truncate text-sm font-medium">{p.name}</p>
                            <p className="text-xs text-steel">{formatPrice(p.price)}</p>
                          </div>
                        </Link>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          )}
          {!query && (
            <div className="space-y-3 p-4">
              {history.length > 0 && (
                <div>
                  <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-steel">History</p>
                  <div className="flex flex-wrap gap-2">
                    {history.map((h) => (
                      <button
                        key={h}
                        type="button"
                        onClick={() => submit(h)}
                        className="rounded-full bg-mist px-3 py-1 text-xs dark:bg-ink"
                      >
                        {h}
                      </button>
                    ))}
                  </div>
                </div>
              )}
              <div>
                <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-steel">Popular</p>
                <div className="flex flex-wrap gap-2">
                  {POPULAR_SEARCHES.map((h) => (
                    <button
                      key={h}
                      type="button"
                      onClick={() => submit(h)}
                      className="rounded-full border border-ink/10 px-3 py-1 text-xs dark:border-sand/20"
                    >
                      {h}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  )
}

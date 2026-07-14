import { useMemo } from 'react'
import { products } from '../../data/products'
import { categories } from '../../data/categories'

const PRICE_MAX = 3000

export default function ProductFilters({ filters, setFilters, onClear }) {
  const voltages = useMemo(
    () =>
      [...new Set(products.map((p) => p.voltage).filter(Boolean))].sort((a, b) =>
        a.localeCompare(b),
      ),
    [],
  )

  const brandList = useMemo(
    () => [...new Set(products.map((p) => p.brand).filter(Boolean))].sort(),
    [],
  )

  const capacities = useMemo(
    () => [...new Set(products.map((p) => p.capacity).filter(Boolean))].sort(),
    [],
  )

  const selectedCategory = categories.find((c) => c.slug === filters.category)
  const subcategories = selectedCategory?.subcategories || []
  const selectedBrands = Array.isArray(filters.brand)
    ? filters.brand
    : filters.brand
      ? [filters.brand]
      : []

  const update = (key, value) => setFilters((f) => ({ ...f, [key]: value }))

  const onCategoryChange = (slug) => {
    setFilters((f) => ({ ...f, category: slug, subcategory: '' }))
  }

  const toggleBrand = (name) => {
    setFilters((f) => {
      const current = Array.isArray(f.brand) ? f.brand : f.brand ? [f.brand] : []
      const next = current.includes(name)
        ? current.filter((b) => b !== name)
        : [...current, name]
      return { ...f, brand: next }
    })
  }

  const minPrice = filters.minPrice === '' || filters.minPrice == null ? 0 : Number(filters.minPrice)
  const maxPrice =
    filters.maxPrice === '' || filters.maxPrice == null ? PRICE_MAX : Number(filters.maxPrice)

  return (
    <aside className="space-y-6 rounded-xl border border-ink/10 bg-white/70 p-4 dark:border-sand/10 dark:bg-ink-soft/70">
      <div>
        <h3 className="font-semibold">Category</h3>
        <select
          className="input-field mt-2"
          value={filters.category || ''}
          onChange={(e) => onCategoryChange(e.target.value)}
          aria-label="Filter by category"
        >
          <option value="">All categories</option>
          {categories.map((c) => (
            <option key={c.id} value={c.slug}>
              {c.name}
            </option>
          ))}
        </select>
      </div>

      {subcategories.length > 0 && (
        <div>
          <h3 className="font-semibold">Subcategory</h3>
          <select
            className="input-field mt-2"
            value={filters.subcategory || ''}
            onChange={(e) => update('subcategory', e.target.value)}
            aria-label="Filter by subcategory"
          >
            <option value="">All subcategories</option>
            {subcategories.map((s) => (
              <option key={s.id} value={s.slug}>
                {s.name}
              </option>
            ))}
          </select>
        </div>
      )}

      <div>
        <h3 className="font-semibold">Price</h3>
        <div className="mt-2 space-y-3">
          <div className="flex gap-2">
            <input
              type="number"
              min={0}
              max={PRICE_MAX}
              placeholder="Min"
              className="input-field"
              value={filters.minPrice ?? ''}
              onChange={(e) => update('minPrice', e.target.value)}
              aria-label="Minimum price"
            />
            <input
              type="number"
              min={0}
              max={PRICE_MAX}
              placeholder="Max"
              className="input-field"
              value={filters.maxPrice ?? ''}
              onChange={(e) => update('maxPrice', e.target.value)}
              aria-label="Maximum price"
            />
          </div>
          <div>
            <label className="text-xs text-steel" htmlFor="price-min-range">
              Min: €{minPrice}
            </label>
            <input
              id="price-min-range"
              type="range"
              min={0}
              max={PRICE_MAX}
              step={10}
              value={minPrice}
              onChange={(e) => {
                const v = Number(e.target.value)
                setFilters((f) => ({
                  ...f,
                  minPrice: v,
                  maxPrice:
                    f.maxPrice !== '' && f.maxPrice != null && Number(f.maxPrice) < v
                      ? v
                      : f.maxPrice,
                }))
              }}
              className="w-full accent-copper"
              aria-label="Minimum price slider"
            />
          </div>
          <div>
            <label className="text-xs text-steel" htmlFor="price-max-range">
              Max: €{maxPrice}
            </label>
            <input
              id="price-max-range"
              type="range"
              min={0}
              max={PRICE_MAX}
              step={10}
              value={maxPrice}
              onChange={(e) => {
                const v = Number(e.target.value)
                setFilters((f) => ({
                  ...f,
                  maxPrice: v,
                  minPrice:
                    f.minPrice !== '' && f.minPrice != null && Number(f.minPrice) > v
                      ? v
                      : f.minPrice,
                }))
              }}
              className="w-full accent-copper"
              aria-label="Maximum price slider"
            />
          </div>
        </div>
      </div>

      <div>
        <h3 className="font-semibold">Brands</h3>
        <div className="mt-2 max-h-48 space-y-2 overflow-y-auto pr-1">
          {brandList.map((name) => (
            <label key={name} className="flex cursor-pointer items-center gap-2 text-sm">
              <input
                type="checkbox"
                checked={selectedBrands.includes(name)}
                onChange={() => toggleBrand(name)}
                aria-label={`Brand ${name}`}
              />
              <span>{name}</span>
            </label>
          ))}
        </div>
      </div>

      <div>
        <h3 className="font-semibold">Availability</h3>
        <select
          className="input-field mt-2"
          value={filters.availability || ''}
          onChange={(e) => update('availability', e.target.value)}
          aria-label="Filter by availability"
        >
          <option value="">Any</option>
          <option value="in-stock">In stock</option>
          <option value="out-of-stock">Out of stock</option>
        </select>
      </div>

      <div>
        <h3 className="font-semibold">Min discount %</h3>
        <input
          type="number"
          min={0}
          max={100}
          className="input-field mt-2"
          value={filters.discount || ''}
          onChange={(e) => update('discount', e.target.value)}
          placeholder="e.g. 15"
          aria-label="Minimum discount percent"
        />
      </div>

      <div>
        <h3 className="font-semibold">Rating</h3>
        <select
          className="input-field mt-2"
          value={filters.rating || ''}
          onChange={(e) => update('rating', e.target.value)}
          aria-label="Filter by rating"
        >
          <option value="">Any</option>
          <option value="4.5">4.5★ & up</option>
          <option value="4">4★ & up</option>
          <option value="3">3★ & up</option>
        </select>
      </div>

      <div>
        <h3 className="font-semibold">Capacity</h3>
        <select
          className="input-field mt-2"
          value={filters.capacity || ''}
          onChange={(e) => update('capacity', e.target.value)}
          aria-label="Filter by capacity"
        >
          <option value="">Any</option>
          {capacities.map((c) => (
            <option key={c} value={c}>
              {c}
            </option>
          ))}
        </select>
        <input
          type="text"
          className="input-field mt-2"
          placeholder="Or type capacity…"
          value={filters.capacity || ''}
          onChange={(e) => update('capacity', e.target.value)}
          aria-label="Capacity text filter"
        />
      </div>

      <div>
        <h3 className="font-semibold">Voltage</h3>
        <select
          className="input-field mt-2"
          value={filters.voltage || ''}
          onChange={(e) => update('voltage', e.target.value)}
          aria-label="Filter by voltage"
        >
          <option value="">Any</option>
          {voltages.map((v) => (
            <option key={v} value={v}>
              {v}
            </option>
          ))}
        </select>
      </div>

      <div>
        <h3 className="font-semibold">Power</h3>
        <input
          type="text"
          className="input-field mt-2"
          placeholder="e.g. 1.5 kW"
          value={filters.power || ''}
          onChange={(e) => update('power', e.target.value)}
          aria-label="Filter by power"
        />
      </div>

      <div>
        <h3 className="font-semibold">Type</h3>
        <div className="mt-2 space-y-2 text-sm">
          {[
            { value: '', label: 'Any' },
            { value: 'commercial', label: 'Commercial' },
            { value: 'domestic', label: 'Domestic' },
          ].map((opt) => (
            <label key={opt.label} className="flex cursor-pointer items-center gap-2">
              <input
                type="radio"
                name="product-type"
                checked={(filters.type || '') === opt.value}
                onChange={() => update('type', opt.value)}
              />
              <span>{opt.label}</span>
            </label>
          ))}
        </div>
      </div>

      <button
        type="button"
        className="btn-secondary w-full"
        onClick={() => {
          if (onClear) onClear()
          else
            setFilters({
              sort: filters.sort || 'newest',
              query: filters.query || '',
            })
        }}
      >
        Clear filters
      </button>
    </aside>
  )
}

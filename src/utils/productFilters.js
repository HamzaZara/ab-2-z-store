export const filterProducts = (list, filters = {}) => {
  let result = [...list]

  if (filters.query) {
    const q = filters.query.toLowerCase()
    result = result.filter(
      (p) =>
        p.name.toLowerCase().includes(q) ||
        p.description.toLowerCase().includes(q) ||
        p.tags?.some((t) => String(t).toLowerCase().includes(q)) ||
        p.sku.toLowerCase().includes(q) ||
        p.brand.toLowerCase().includes(q),
    )
  }

  if (filters.category) {
    result = result.filter((p) => p.category === filters.category)
  }

  if (filters.subcategory) {
    result = result.filter((p) => p.subcategory === filters.subcategory)
  }

  if (filters.brand) {
    const brands = Array.isArray(filters.brand) ? filters.brand : [filters.brand]
    if (brands.filter(Boolean).length) {
      result = result.filter((p) => brands.includes(p.brand))
    }
  }

  if (filters.availability === 'in-stock') {
    result = result.filter((p) => p.stock > 0)
  } else if (filters.availability === 'out-of-stock') {
    result = result.filter((p) => p.stock <= 0)
  }

  if (filters.minPrice != null && filters.minPrice !== '') {
    result = result.filter((p) => p.price >= Number(filters.minPrice))
  }

  if (filters.maxPrice != null && filters.maxPrice !== '') {
    result = result.filter((p) => p.price <= Number(filters.maxPrice))
  }

  if (filters.rating) {
    result = result.filter((p) => p.rating >= Number(filters.rating))
  }

  if (filters.discount) {
    result = result.filter((p) => (p.discount || 0) >= Number(filters.discount))
  }

  if (filters.color) {
    result = result.filter((p) => p.color?.toLowerCase().includes(filters.color.toLowerCase()))
  }

  if (filters.material) {
    result = result.filter((p) =>
      p.material?.toLowerCase().includes(filters.material.toLowerCase()),
    )
  }

  if (filters.type) {
    result = result.filter((p) => p.type === filters.type)
  }

  if (filters.voltage) {
    result = result.filter((p) => p.voltage === filters.voltage)
  }

  if (filters.capacity) {
    result = result.filter((p) =>
      String(p.capacity || '')
        .toLowerCase()
        .includes(String(filters.capacity).toLowerCase()),
    )
  }

  if (filters.power) {
    result = result.filter((p) =>
      String(p.power || '')
        .toLowerCase()
        .includes(String(filters.power).toLowerCase()),
    )
  }

  return sortProducts(result, filters.sort)
}

export const sortProducts = (list, sort) => {
  const sorted = [...list]
  switch (sort) {
    case 'oldest':
      return sorted.reverse()
    case 'price-high':
      return sorted.sort((a, b) => b.price - a.price)
    case 'price-low':
      return sorted.sort((a, b) => a.price - b.price)
    case 'a-z':
    case 'alphabetical':
      return sorted.sort((a, b) => a.name.localeCompare(b.name))
    case 'z-a':
      return sorted.sort((a, b) => b.name.localeCompare(a.name))
    case 'discount':
      return sorted.sort((a, b) => (b.discount || 0) - (a.discount || 0))
    case 'rating':
    case 'highest-rated':
      return sorted.sort((a, b) => b.rating - a.rating)
    case 'best-selling':
      return sorted.sort((a, b) => Number(b.bestSeller) - Number(a.bestSeller) || b.reviewCount - a.reviewCount)
    case 'most-popular':
      return sorted.sort((a, b) => (b.views || 0) - (a.views || 0) || Number(b.popular) - Number(a.popular))
    case 'newest':
    default:
      return sorted
  }
}

export const liveSearchSuggestions = (list, query, limit = 6) => {
  if (!query?.trim()) return []
  const q = query.toLowerCase()
  return list
    .filter(
      (p) =>
        p.name.toLowerCase().includes(q) ||
        p.brand.toLowerCase().includes(q) ||
        p.tags?.some((t) => String(t).toLowerCase().includes(q)),
    )
    .slice(0, limit)
}

export const highlightMatch = (text, query) => {
  if (!query?.trim()) return text
  const idx = text.toLowerCase().indexOf(query.toLowerCase())
  if (idx < 0) return text
  return {
    before: text.slice(0, idx),
    match: text.slice(idx, idx + query.length),
    after: text.slice(idx + query.length),
  }
}

/** Map Supabase product row (+ joins) to the UI product shape used across the app */
export function mapProduct(row) {
  if (!row) return null
  const images = (row.product_images || [])
    .slice()
    .sort((a, b) => a.sort_order - b.sort_order)
    .map((img) => img.url)

  const brandName = row.brands?.name || row.brand || 'AB-2-Z'
  const categorySlug = row.categories?.slug || row.category || ''
  const subcategorySlug = row.subcategories?.slug || row.subcategory || ''

  return {
    id: row.id,
    name: row.name,
    slug: row.slug,
    sku: row.sku,
    barcode: row.barcode,
    brand: brandName,
    brandId: row.brand_id,
    category: categorySlug,
    categoryId: row.category_id,
    subcategory: subcategorySlug,
    subcategoryId: row.subcategory_id,
    price: Number(row.sale_price ?? row.price),
    compareAtPrice: Number(row.compare_at_price || row.price),
    discount: Number(row.discount || 0),
    stock: Number(row.stock ?? row.inventory?.stock ?? 0),
    lowStockThreshold: row.low_stock_threshold ?? 5,
    rating: Number(row.rating || 0),
    reviewCount: Number(row.review_count || 0),
    featured: !!row.featured,
    bestSeller: !!row.best_seller,
    latest: !!row.is_latest,
    popular: !!row.popular,
    dealOfWeek: !!row.deal_of_week,
    flashSale: !!row.flash_sale,
    views: Number(row.views || 0),
    color: row.color,
    material: row.material,
    capacity: row.capacity,
    voltage: row.voltage,
    power: row.power,
    type: row.type,
    weight: row.weight,
    dimensions: row.dimensions || {},
    images: images.length ? images : ['/images/products/placeholder.svg'],
    description: row.description || '',
    specifications: row.specifications || {},
    features: row.features || [],
    downloads: row.downloads || [
      { name: 'User Manual (PDF)', url: '#' },
      { name: 'Spec Sheet (PDF)', url: '#' },
    ],
    shipping: row.shipping_info || 'Free shipping over €150.',
    warranty: row.warranty || 'Manufacturer warranty included.',
    tags: row.tags || [],
    faqs: row.faqs || [],
    qa: row.qa || [],
    seo: {
      title: row.seo_title || row.name,
      description: row.seo_description || row.description,
    },
    relatedProductIds: row.related_product_ids || [],
    isActive: row.is_active !== false,
  }
}

export function mapCategory(row) {
  if (!row) return null
  return {
    id: row.id,
    name: row.name,
    slug: row.slug,
    description: row.description,
    image: row.image_url,
    banner: row.banner_url,
    icon: row.icon,
    seo: {
      title: row.seo_title || row.name,
      description: row.seo_description || row.description,
      keywords: row.seo_keywords || '',
    },
    subcategories: (row.subcategories || []).map((s) => ({
      id: s.id,
      name: s.name,
      slug: s.slug,
      description: s.description,
      image: s.image_url,
      children: [],
    })),
  }
}

export function mapProfile(row) {
  if (!row) return null
  return {
    id: row.id,
    email: row.email,
    name: row.full_name || row.email?.split('@')[0],
    phone: row.phone || '',
    role: row.role || 'customer',
    avatarUrl: row.avatar_url,
    newsletterOptIn: !!row.newsletter_opt_in,
  }
}

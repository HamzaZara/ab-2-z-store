/**
 * Seeds Supabase from local catalog.
 * Requires env: VITE_SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY
 *
 * Usage:
 *   node --env-file=.env scripts/seed-supabase.mjs
 */
import { createClient } from '@supabase/supabase-js'
import { pathToFileURL, fileURLToPath } from 'url'
import path from 'path'

const url = process.env.VITE_SUPABASE_URL
const key = process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.VITE_SUPABASE_SERVICE_ROLE_KEY

if (!url || !key) {
  console.error('Set VITE_SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY')
  process.exit(1)
}

const sb = createClient(url, key)
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')

const productsMod = await import(pathToFileURL(path.join(root, 'src/data/products.js')).href)
const categoriesMod = await import(pathToFileURL(path.join(root, 'src/data/categories.js')).href)
const { products, brands, coupons } = productsMod
const { categories } = categoriesMod

async function upsertBrand(b) {
  const { data, error } = await sb
    .from('brands')
    .upsert({ name: b.name, slug: b.slug, logo_url: b.logo, is_active: true }, { onConflict: 'slug' })
    .select()
    .single()
  if (error) throw error
  return data
}

async function upsertCategory(c) {
  const { data, error } = await sb
    .from('categories')
    .upsert(
      {
        name: c.name,
        slug: c.slug,
        description: c.description,
        image_url: c.image,
        banner_url: c.banner,
        icon: c.icon,
        seo_title: c.seo?.title,
        seo_description: c.seo?.description,
        seo_keywords: c.seo?.keywords,
        is_active: true,
      },
      { onConflict: 'slug' },
    )
    .select()
    .single()
  if (error) throw error

  for (const sub of c.subcategories || []) {
    await sb.from('subcategories').upsert(
      {
        category_id: data.id,
        name: sub.name,
        slug: sub.slug,
        description: sub.description,
        image_url: sub.image,
        is_active: true,
      },
      { onConflict: 'category_id,slug' },
    )
  }
  return data
}

console.log('Seeding brands…')
const brandMap = {}
for (const b of brands) {
  brandMap[b.name] = await upsertBrand(b)
}

console.log('Seeding categories…')
const catMap = {}
for (const c of categories) {
  catMap[c.slug] = await upsertCategory(c)
}

console.log('Seeding products…')
let n = 0
for (const p of products) {
  const cat = catMap[p.category]
  let subId = null
  if (cat && p.subcategory) {
    const { data: sub } = await sb
      .from('subcategories')
      .select('id')
      .eq('category_id', cat.id)
      .eq('slug', p.subcategory)
      .maybeSingle()
    subId = sub?.id || null
  }

  const { data: product, error } = await sb
    .from('products')
    .upsert(
      {
        name: p.name,
        slug: p.slug,
        sku: p.sku,
        barcode: p.barcode,
        description: p.description,
        brand_id: brandMap[p.brand]?.id || null,
        category_id: cat?.id || null,
        subcategory_id: subId,
        price: p.price,
        compare_at_price: p.compareAtPrice,
        discount: p.discount,
        stock: p.stock,
        capacity: p.capacity,
        voltage: p.voltage,
        power: p.power,
        type: p.type,
        color: p.color,
        material: p.material,
        specifications: p.specifications,
        features: p.features,
        tags: p.tags,
        rating: p.rating,
        review_count: p.reviewCount,
        views: p.views || 0,
        featured: p.featured,
        best_seller: p.bestSeller,
        is_latest: p.latest,
        popular: p.popular,
        deal_of_week: p.dealOfWeek,
        flash_sale: p.flashSale,
        warranty: p.warranty,
        shipping_info: p.shipping,
        is_active: true,
      },
      { onConflict: 'slug' },
    )
    .select()
    .single()
  if (error) {
    console.warn('Product fail', p.sku, error.message)
    continue
  }

  await sb.from('product_images').delete().eq('product_id', product.id)
  await sb.from('product_images').insert(
    (p.images || []).map((url, i) => ({
      product_id: product.id,
      url,
      sort_order: i,
      is_primary: i === 0,
    })),
  )
  await sb.from('inventory').upsert({
    product_id: product.id,
    stock: p.stock,
    low_stock_threshold: 5,
  })
  n++
}

for (const c of coupons) {
  await sb.from('coupons').upsert(
    {
      code: c.code,
      type: c.type,
      value: c.value,
      min_order: c.minOrder,
      label: c.label,
      is_active: true,
    },
    { onConflict: 'code' },
  )
}

console.log(`Seeded ${n} products, ${brands.length} brands, ${categories.length} categories`)

/**
 * Download real stock photos (Unsplash) for each product image slot.
 * Usage: node scripts/download-product-images.mjs
 */
import fs from 'fs'
import path from 'path'
import { fileURLToPath } from 'url'
import https from 'https'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const root = path.join(__dirname, '..')
const outDir = path.join(root, 'public', 'images', 'products')
const slugs = JSON.parse(fs.readFileSync(path.join(__dirname, 'product-image-slugs.json'), 'utf8'))

/** Curated Unsplash photo IDs by product theme (royalty-free stock) */
const POOLS = {
  pizza: [
    '1513104890138-7c749659a591',
    '1565299624946-b28f40a0ae38',
    '1574071318508-1cdbab80d002',
    '1604382354936-07c5d9983bd3',
    '1593566124199-bf92064dd989',
    '1541745537411-b8046dc6d66c',
  ],
  oven: [
    '1585515320310-259814833e62',
    '1574269909862-7e1d70bb8078',
    '1556911220-e0ba80552f3d',
    '1556910103-1c02745aae4d',
    '1495521821757-a1efb6729352',
  ],
  dough: [
    '1509440159596-0249088772ff',
    '1549931319-a545dcf3bc73',
    '1608198093002-ad4e505484ba',
    '1621996346565-e3dbc646d9a9',
  ],
  mixer: [
    '1577042939454-8b29d442b402',
    '1596797038530-2c107229654b',
    '1556910103-1c02745aae4d',
    '1556909114-f6e7ad7d3136',
    '1590283603385-17ffb3a7f29f',
  ],
  freezer: [
    '1571175443880-49e1d25b2bc5',
    '1584568694244-14fbdf83bd30',
    '1626806787461-102c1bfaaea1',
    '1604719312566-891d7a75dc9f',
    '1610701596007-11502861dcfa',
  ],
  microwave: [
    '1585515320310-259814833e62',
    '1556911220-bff31c812dba',
    '1556909114-f6e7ad7d3136',
  ],
  cooker: [
    '1556911220-e0ba80552f3d',
    '1574269909862-7e1d70bb8078',
    '1600585154340-be6161a56a0c',
    '1556910103-1c02745aae4d',
  ],
  airfryer: [
    '1605478371310-a9a7ac64dcd1',
    '1626806787461-102c1bfaaea1',
    '1546069901-ba9599a7e63c',
  ],
  rice: [
    '1516684669134-de6f7c473a2a',
    '1536304993881-ff6e9caded99',
    '1603133879545-9fd4a1cae2d2',
  ],
  kettle: [
    '1544787219-7f47ccb76574',
    '1594631252845-29fc4cc0c76d',
    '1563227812-0ea4c22bbc67',
  ],
  juicer: [
    '1600277661916-0c55b7d0e6f4',
    '1622597467830-61fca87d9b8e',
    '1613478223719-2ab802a3fbf3',
  ],
  blender: [
    '1574653853021-03241529bfab',
    '1626082927389-6cd097cdc6ec',
    '1600277661916-0c55b7d0e6f4',
  ],
  hood: [
    '1556911220-bff31c812dba',
    '1556909114-f6e7ad7d3136',
    '1600585154340-be6161a56a0c',
  ],
  dishrack: [
    '1556912172-45b7abe8b7e1',
    '1584622650111-993a426fbf0a',
    '1563450090-b936d312d3c1',
  ],
  knife: [
    '1593618998160-e34014e97547',
    '1606914469633-bd39206bcf4f',
    '1566456070443-05d8dbaa89d4',
  ],
  storage: [
    '1604719312566-891d7a75dc9f',
    '1584622650111-993a426fbf0a',
    '1556912172-45b7abe8b7e1',
  ],
  cookware: [
    '1556910103-1c02745aae4d',
    '1584990347441-b0f04b48c4c6',
    '1600585154340-be6161a56a0c',
    '1574269909862-7e1d70bb8078',
  ],
  bakeware: [
    '1486427944299-d1955d23fd32',
    '1495521821757-a1efb6729352',
    '1509440159596-0249088772ff',
  ],
  trolley: [
    '1556911220-bff31c812dba',
    '1600585152220-90363fe7e115',
    '1563450090-b936d312d3c1',
  ],
  dining: [
    '1414235077428-338989a2e8c0',
    '1517248135467-4c7edcad34c4',
    '1559339352-11d035aa65de',
  ],
  clock: [
    '1509048197250-8d17cdcd54fb',
    '1563861826100-9cb868fdbe1c',
    '1495364141860-b9e69ed6c5c4',
  ],
  frame: [
    '1513519245088-0e12902e35a6',
    '1513694203232-719a280e022f',
    '1582582429416-b4fb4ca4bdb7',
  ],
  plant: [
    '1485955909002-be7e70d7ae7f',
    '1416879595882-3373bec703bd',
    '1459416985168-85d06f8d15e3',
  ],
  decor: [
    '1610701596007-11502861dcfa',
    '1556912172-45b7abe8b7e1',
    '1414235077428-338989a2e8c0',
  ],
  lighting: [
    '1524484483546-60aad89c2c2a',
    '1513506003901-1e6a2298949a',
    '1558618666-fcd25c85f82e',
  ],
  kitchen: [
    '1556911220-bff31c812dba',
    '1556909114-f6e7ad7d3136',
    '1556910103-1c02745aae4d',
    '1600585154340-be6161a56a0c',
  ],
}

function pickPool(name) {
  const s = name.toLowerCase()
  if (s.includes('pizza') || s.includes('conveyor') || s.includes('deck')) return POOLS.pizza
  if (s.includes('dough') || s.includes('rounder')) return POOLS.dough
  if (s.includes('mixer') || s.includes('spiral') || s.includes('planetary')) return POOLS.mixer
  if (s.includes('freezer') || s.includes('chest')) return POOLS.freezer
  if (s.includes('microwave')) return POOLS.microwave
  if (s.includes('oven') && !s.includes('air')) return POOLS.oven
  if (s.includes('cooker') || s.includes('induction') || s.includes('range') || s.includes('burner'))
    return POOLS.cooker
  if (s.includes('air-fryer') || s.includes('airfryer')) return POOLS.airfryer
  if (s.includes('rice')) return POOLS.rice
  if (s.includes('kettle')) return POOLS.kettle
  if (s.includes('juicer')) return POOLS.juicer
  if (s.includes('blender')) return POOLS.blender
  if (s.includes('hood') || s.includes('exhaust')) return POOLS.hood
  if (s.includes('dish')) return POOLS.dishrack
  if (s.includes('knife')) return POOLS.knife
  if (s.includes('storage') || s.includes('container')) return POOLS.storage
  if (s.includes('cookware') || s.includes('pot') || s.includes('nonstick')) return POOLS.cookware
  if (s.includes('bake') || s.includes('baking')) return POOLS.bakeware
  if (s.includes('trolley')) return POOLS.trolley
  if (s.includes('dining') || s.includes('dinnerware') || s.includes('ceramic')) return POOLS.dining
  if (s.includes('clock')) return POOLS.clock
  if (s.includes('frame') || s.includes('gallery')) return POOLS.frame
  if (s.includes('plant') || s.includes('olive') || s.includes('monstera') || s.includes('faux'))
    return POOLS.plant
  if (s.includes('led') || s.includes('light') || s.includes('pendant')) return POOLS.lighting
  if (s.includes('decor') || s.includes('bowl') || s.includes('accent')) return POOLS.decor
  return POOLS.kitchen
}

function photoUrl(photoId, variant) {
  // Slight crop variance so gallery images look different
  const crops = ['center', 'top', 'entropy', 'edges']
  const crop = crops[variant % crops.length]
  return `https://images.unsplash.com/photo-${photoId}?auto=format&fit=crop&w=900&h=700&q=80&crop=${crop}`
}

function download(url, dest) {
  return new Promise((resolve, reject) => {
    const file = fs.createWriteStream(dest)
    const req = https.get(
      url,
      {
        headers: {
          'User-Agent': 'AB-2-Z-Store/1.0 (product catalog seed)',
          Accept: 'image/*',
        },
      },
      (res) => {
        if (res.statusCode >= 300 && res.statusCode < 400 && res.headers.location) {
          file.close()
          fs.unlinkSync(dest)
          return download(res.headers.location, dest).then(resolve, reject)
        }
        if (res.statusCode !== 200) {
          file.close()
          fs.unlinkSync(dest)
          return reject(new Error(`HTTP ${res.statusCode} for ${url}`))
        }
        res.pipe(file)
        file.on('finish', () => file.close(() => resolve()))
      },
    )
    req.on('error', (err) => {
      file.close()
      try {
        fs.unlinkSync(dest)
      } catch {
        /* ignore */
      }
      reject(err)
    })
  })
}

async function mapLimit(items, limit, fn) {
  const results = []
  let i = 0
  async function worker() {
    while (i < items.length) {
      const idx = i++
      results[idx] = await fn(items[idx], idx)
    }
  }
  await Promise.all(Array.from({ length: Math.min(limit, items.length) }, () => worker()))
  return results
}

fs.mkdirSync(outDir, { recursive: true })

let ok = 0
let fail = 0
const failed = []

console.log(`Downloading ${slugs.length} product images…`)

await mapLimit(slugs, 6, async (slug, index) => {
  const pool = pickPool(slug)
  const photoId = pool[index % pool.length]
  const variant = Number(slug.split('-').pop()) || 1
  const url = photoUrl(photoId, variant + index)
  const dest = path.join(outDir, `${slug}.jpg`)
  try {
    if (fs.existsSync(dest) && fs.statSync(dest).size > 5000) {
      ok++
      return
    }
    await download(url, dest)
    const size = fs.statSync(dest).size
    if (size < 2000) throw new Error(`File too small (${size}b)`)
    ok++
    if (ok % 25 === 0) console.log(`  ${ok}/${slugs.length}…`)
  } catch (err) {
    fail++
    failed.push({ slug, error: err.message })
    // Fallback: try kitchen pool
    try {
      const fallback = photoUrl(POOLS.kitchen[index % POOLS.kitchen.length], variant)
      await download(fallback, dest)
      if (fs.statSync(dest).size > 2000) {
        ok++
        fail--
        failed.pop()
      }
    } catch {
      /* keep failed */
    }
  }
})

console.log(`Done: ${ok} ok, ${fail} failed`)
if (failed.length) {
  console.log('Failed:', failed.slice(0, 10))
}

// Point catalog at .jpg instead of .svg
const productsPath = path.join(root, 'src', 'data', 'products.js')
let productsSrc = fs.readFileSync(productsPath, 'utf8')
const before = (productsSrc.match(/\.svg"/g) || []).length
productsSrc = productsSrc.replace(/\/images\/products\/([^"']+)\.svg/g, '/images/products/$1.jpg')
fs.writeFileSync(productsPath, productsSrc)
const after = (productsSrc.match(/\/images\/products\/[^"']+\.jpg/g) || []).length
console.log(`Updated products.js: ${before} .svg refs → ${after} .jpg refs`)

import fs from 'fs'
import path from 'path'
import { fileURLToPath } from 'url'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const root = path.join(__dirname, '..', 'public', 'images')

const productSlugsPath = path.join(__dirname, 'product-image-slugs.json')
const productFiles = fs.existsSync(productSlugsPath)
  ? JSON.parse(fs.readFileSync(productSlugsPath, 'utf8'))
  : []

const categories = [
  'commercial-pizza-ovens', 'conveyor-pizza-ovens', 'deck-ovens', 'dough-machines',
  'pizza-dough-machines', 'mixers', 'planetary-mixers', 'spiral-mixers', 'freezers',
  'deep-freezers', 'display-freezers', 'chest-freezers', 'home-appliances',
  'microwave-ovens', 'electric-ovens', 'cookers', 'electric-cookers', 'gas-cookers',
  'small-appliances', 'air-fryers', 'rice-cookers', 'electric-kettles', 'juicers',
  'blenders', 'ventilation', 'kitchen-hoods', 'kitchen-accessories', 'dish-racks',
  'knife-sets', 'storage-containers', 'cookware', 'cookware-sets', 'bakeware',
  'bakeware-kits', 'kitchen-furniture', 'kitchen-trolleys', 'home-decorations',
  'dining-accessories', 'wall-clocks', 'wall-frames', 'artificial-plants',
  'home-decor', 'lighting', 'led-lighting',
]

const banners = [
  ...categories,
  'hero-1', 'hero-2', 'hero-3', 'offer-1', 'offer-2', 'offer-3',
  'room-commercial', 'room-home', 'room-dining', 'room-bakery', 'promo-strip',
]

const brands = ['ab-pro', 'coldpeak', 'heatline', 'steamwell', 'blendcraft', 'edgemaster', 'tempohome', 'organizepro']
const instagram = ['ig-1', 'ig-2', 'ig-3', 'ig-4', 'ig-5', 'ig-6', 'avatar-1', 'avatar-2', 'avatar-3']
const icons = ['trust-shipping', 'trust-secure', 'trust-support', 'trust-warranty', 'trust-returns', 'pay-visa', 'pay-mastercard', 'pay-paypal', 'pay-cod']

const palettes = [
  ['#2a323c', '#b8652f'],
  ['#1a2330', '#5c6b7a'],
  ['#243028', '#8f4a1f'],
  ['#1f242b', '#c47a45'],
]

function svgPlaceholder(label, w = 900, h = 700, i = 0) {
  const [bg, accent] = palettes[i % palettes.length]
  const safe = String(label).replace(/&/g, '&amp;').replace(/</g, '&lt;')
  return `<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}">
  <defs>
    <linearGradient id="g" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="${bg}"/>
      <stop offset="100%" stop-color="${accent}"/>
    </linearGradient>
  </defs>
  <rect width="100%" height="100%" fill="url(#g)"/>
  <circle cx="${w * 0.8}" cy="${h * 0.2}" r="${h * 0.28}" fill="rgba(255,255,255,0.08)"/>
  <circle cx="${w * 0.15}" cy="${h * 0.75}" r="${h * 0.2}" fill="rgba(0,0,0,0.15)"/>
  <text x="50%" y="48%" text-anchor="middle" fill="rgba(255,255,255,0.95)" font-family="Georgia, serif" font-size="${Math.max(18, w / 24)}" font-weight="600">${safe}</text>
  <text x="50%" y="58%" text-anchor="middle" fill="rgba(255,255,255,0.7)" font-family="Arial, sans-serif" font-size="${Math.max(12, w / 42)}">AB-2-Z Store</text>
</svg>`
}

function writeSvg(dir, name, label, idx, w, h) {
  fs.mkdirSync(dir, { recursive: true })
  fs.writeFileSync(path.join(dir, `${name}.svg`), svgPlaceholder(label, w, h, idx))
}

let i = 0
for (const name of productFiles) {
  writeSvg(path.join(root, 'products'), name, name.replace(/-/g, ' '), i++, 900, 700)
}
for (const name of categories) {
  writeSvg(path.join(root, 'categories'), name, name.replace(/-/g, ' '), i++, 800, 600)
}
for (const name of banners) {
  writeSvg(path.join(root, 'banners'), name, name.replace(/-/g, ' '), i++, 1600, 700)
}
for (const name of instagram) {
  writeSvg(path.join(root, 'instagram'), name, name.replace(/-/g, ' '), i++, 600, 600)
}
for (const name of icons) {
  writeSvg(path.join(root, 'icons'), name, name.replace(/-/g, ' '), i++, 128, 128)
}
for (const name of brands) {
  const dir = path.join(root, 'brands')
  fs.mkdirSync(dir, { recursive: true })
  fs.writeFileSync(
    path.join(dir, `${name}.svg`),
    `<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" width="200" height="80" viewBox="0 0 200 80">
  <rect width="200" height="80" rx="8" fill="#f3efe8"/>
  <text x="100" y="46" text-anchor="middle" font-family="Arial,sans-serif" font-size="15" font-weight="700" fill="#2a323c">${name.toUpperCase()}</text>
</svg>`,
  )
}

console.log(`Placeholders ready: ${productFiles.length} product images`)

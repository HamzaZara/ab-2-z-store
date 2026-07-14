/**
 * Real Unsplash photos for hero / category / room banners.
 */
import fs from 'fs'
import path from 'path'
import { fileURLToPath } from 'url'
import https from 'https'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const root = path.join(__dirname, '..')

const targets = [
  ['banners', 'hero-1', '1556911220-bff31c812dba', 1600, 900],
  ['banners', 'hero-2', '1556909114-f6e7ad7d3136', 1600, 900],
  ['banners', 'hero-3', '1414235077428-338989a2e8c0', 1600, 900],
  ['banners', 'offer-1', '1513104890138-7c749659a591', 1200, 800],
  ['banners', 'offer-2', '1571175443880-49e1d25b2bc5', 1200, 800],
  ['banners', 'offer-3', '1577042939454-8b29d442b402', 1200, 800],
  ['banners', 'room-commercial', '1556911220-e0ba80552f3d', 1400, 900],
  ['banners', 'room-home', '1556909114-f6e7ad7d3136', 1400, 900],
  ['banners', 'room-dining', '1517248135467-4c7edcad34c4', 1400, 900],
  ['banners', 'room-bakery', '1509440159596-0249088772ff', 1400, 900],
  ['banners', 'promo-strip', '1600585154340-be6161a56a0c', 1600, 500],
  ['instagram', 'ig-1', '1565299624946-b28f40a0ae38', 800, 800],
  ['instagram', 'ig-2', '1574071318508-1cdbab80d002', 800, 800],
  ['instagram', 'ig-3', '1546069901-ba9599a7e63c', 800, 800],
  ['instagram', 'ig-4', '1486427944299-d1955d23fd32', 800, 800],
  ['instagram', 'ig-5', '1556910103-1c02745aae4d', 800, 800],
  ['instagram', 'ig-6', '1416879595882-3373bec703bd', 800, 800],
]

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

const catPhotos = [
  '1513104890138-7c749659a591',
  '1556911220-bff31c812dba',
  '1577042939454-8b29d442b402',
  '1571175443880-49e1d25b2bc5',
  '1585515320310-259814833e62',
  '1556910103-1c02745aae4d',
  '1593618998160-e34014e97547',
  '1414235077428-338989a2e8c0',
]

function download(url, dest) {
  return new Promise((resolve, reject) => {
    const file = fs.createWriteStream(dest)
    https
      .get(url, { headers: { 'User-Agent': 'AB-2-Z-Store/1.0', Accept: 'image/*' } }, (res) => {
        if (res.statusCode >= 300 && res.statusCode < 400 && res.headers.location) {
          file.close()
          try {
            fs.unlinkSync(dest)
          } catch {
            /* */
          }
          return download(res.headers.location, dest).then(resolve, reject)
        }
        if (res.statusCode !== 200) {
          file.close()
          try {
            fs.unlinkSync(dest)
          } catch {
            /* */
          }
          return reject(new Error(`HTTP ${res.statusCode}`))
        }
        res.pipe(file)
        file.on('finish', () => file.close(() => resolve()))
      })
      .on('error', reject)
  })
}

let n = 0
for (const [folder, name, id, w, h] of targets) {
  const dir = path.join(root, 'public', 'images', folder)
  fs.mkdirSync(dir, { recursive: true })
  const dest = path.join(dir, `${name}.jpg`)
  const url = `https://images.unsplash.com/photo-${id}?auto=format&fit=crop&w=${w}&h=${h}&q=80`
  try {
    await download(url, dest)
    n++
    console.log('ok', folder, name)
  } catch (e) {
    console.warn('fail', name, e.message)
  }
}

for (let i = 0; i < categories.length; i++) {
  const name = categories[i]
  const dir = path.join(root, 'public', 'images', 'categories')
  fs.mkdirSync(dir, { recursive: true })
  const dest = path.join(dir, `${name}.jpg`)
  const id = catPhotos[i % catPhotos.length]
  const url = `https://images.unsplash.com/photo-${id}?auto=format&fit=crop&w=800&h=600&q=80&crop=entropy`
  try {
    await download(url, dest)
    n++
  } catch (e) {
    console.warn('fail cat', name, e.message)
  }
}

// Point data files that hardcode .svg banner paths to .jpg where we have downloads
const patchFiles = [
  path.join(root, 'src', 'data', 'products.js'),
  path.join(root, 'src', 'data', 'categories.js'),
  path.join(root, 'src', 'components', 'home', 'HeroSlider.jsx'),
  path.join(root, 'src', 'components', 'home', 'PromoBanners.jsx'),
  path.join(root, 'src', 'components', 'home', 'ShopByRoom.jsx'),
  path.join(root, 'src', 'components', 'home', 'InstagramGallery.jsx'),
  path.join(root, 'src', 'components', 'home', 'CategoryCards.jsx'),
  path.join(root, 'src', 'components', 'home', 'CategoryIcons.jsx'),
]

for (const file of patchFiles) {
  if (!fs.existsSync(file)) continue
  let src = fs.readFileSync(file, 'utf8')
  const next = src
    .replace(/\/images\/banners\/(hero-\d|offer-\d|room-[a-z]+|promo-strip)\.svg/g, '/images/banners/$1.jpg')
    .replace(/\/images\/categories\/([a-z0-9-]+)\.svg/g, '/images/categories/$1.jpg')
    .replace(/\/images\/instagram\/(ig-\d)\.svg/g, '/images/instagram/$1.jpg')
  if (next !== src) {
    fs.writeFileSync(file, next)
    console.log('patched', path.basename(file))
  }
}

console.log(`Downloaded ${n} lifestyle/banner images`)

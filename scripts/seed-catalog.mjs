/**
 * Generates src/data/products.js with 60+ catalog products
 * and lists image filenames for regenerate.
 */
import fs from 'fs'
import path from 'path'
import { fileURLToPath } from 'url'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const root = path.join(__dirname, '..')

const catalog = [
  // Commercial Pizza Ovens / Conveyor / Deck
  { name: 'Electric Conveyor Pizza Oven', cat: 'commercial-pizza-ovens', sub: 'conveyor-pizza-ovens', brand: 'AB-Pro', price: 2499, compare: 2999, stock: 8, rating: 4.8, reviews: 42, type: 'commercial', voltage: '380V', capacity: '40/hr', power: '12 kW', featured: true, bestSeller: true, popular: true, dealOfWeek: true },
  { name: 'Gas Conveyor Pizza Oven', cat: 'commercial-pizza-ovens', sub: 'conveyor-pizza-ovens', brand: 'AB-Pro', price: 2799, compare: 3299, stock: 5, rating: 4.7, reviews: 28, type: 'commercial', voltage: 'N/A', capacity: '45/hr', power: 'Gas', featured: true, bestSeller: true },
  { name: 'Double Deck Pizza Oven', cat: 'commercial-pizza-ovens', sub: 'deck-ovens', brand: 'HeatLine', price: 1899, compare: 2199, stock: 7, rating: 4.6, reviews: 35, type: 'commercial', voltage: '380V', capacity: '8 pizzas', power: '9 kW', latest: true, popular: true },
  { name: 'Single Deck Electric Oven', cat: 'commercial-pizza-ovens', sub: 'deck-ovens', brand: 'HeatLine', price: 999, compare: 1199, stock: 12, rating: 4.5, reviews: 51, type: 'commercial', voltage: '220V', capacity: '4 pizzas', power: '4.5 kW', flashSale: true, discount: 17 },
  { name: 'Compact Countertop Pizza Oven', cat: 'commercial-pizza-ovens', sub: 'deck-ovens', brand: 'HeatLine', price: 449, compare: 549, stock: 20, rating: 4.4, reviews: 67, type: 'domestic', voltage: '220V', capacity: '2 pizzas', power: '2.2 kW', latest: true },

  // Dough / Mixers
  { name: 'Commercial Dough Machine 25kg', cat: 'dough-machines', sub: 'pizza-dough-machines', brand: 'AB-Pro', price: 899, compare: 1099, stock: 15, rating: 4.7, reviews: 68, type: 'commercial', voltage: '220V', capacity: '25 kg', power: '1.5 kW', featured: true, bestSeller: true, popular: true, flashSale: true },
  { name: 'Pizza Dough Rounder', cat: 'dough-machines', sub: 'pizza-dough-machines', brand: 'AB-Pro', price: 1299, compare: 1499, stock: 6, rating: 4.6, reviews: 19, type: 'commercial', voltage: '220V', capacity: '30 pcs/min', power: '0.75 kW', featured: true },
  { name: 'Spiral Mixer 20L', cat: 'mixers', sub: 'spiral-mixers', brand: 'BlendCraft', price: 1199, compare: 1399, stock: 9, rating: 4.8, reviews: 44, type: 'commercial', voltage: '220V', capacity: '20 L', power: '1.1 kW', bestSeller: true, dealOfWeek: true },
  { name: 'Spiral Mixer 40L', cat: 'mixers', sub: 'spiral-mixers', brand: 'BlendCraft', price: 1899, compare: 2199, stock: 4, rating: 4.7, reviews: 22, type: 'commercial', voltage: '380V', capacity: '40 L', power: '2.2 kW', popular: true },
  { name: 'Planetary Mixer 10L', cat: 'mixers', sub: 'planetary-mixers', brand: 'BlendCraft', price: 649, compare: 799, stock: 14, rating: 4.6, reviews: 55, type: 'commercial', voltage: '220V', capacity: '10 L', power: '0.75 kW', latest: true, flashSale: true },
  { name: 'Planetary Mixer 20L', cat: 'mixers', sub: 'planetary-mixers', brand: 'BlendCraft', price: 999, compare: 1199, stock: 8, rating: 4.7, reviews: 31, type: 'commercial', voltage: '220V', capacity: '20 L', power: '1.1 kW', featured: true },
  { name: 'Kitchen Stand Mixer 5L', cat: 'mixers', sub: 'planetary-mixers', brand: 'BlendCraft', price: 189, compare: 229, stock: 22, rating: 4.6, reviews: 87, type: 'domestic', voltage: '220V', capacity: '5 L', power: '1 kW', bestSeller: true, dealOfWeek: true },

  // Freezers
  { name: 'Commercial Deep Freezer 400L', cat: 'freezers', sub: 'deep-freezers', brand: 'ColdPeak', price: 1199, compare: 1399, stock: 6, rating: 4.6, reviews: 31, type: 'commercial', voltage: '220V', capacity: '400 L', power: '180 W', featured: true, bestSeller: true, popular: true, dealOfWeek: true },
  { name: 'Commercial Deep Freezer 600L', cat: 'freezers', sub: 'deep-freezers', brand: 'ColdPeak', price: 1599, compare: 1849, stock: 4, rating: 4.7, reviews: 18, type: 'commercial', voltage: '220V', capacity: '600 L', power: '220 W', featured: true },
  { name: 'Display Freezer Upright', cat: 'freezers', sub: 'display-freezers', brand: 'ColdPeak', price: 1899, compare: 2199, stock: 5, rating: 4.5, reviews: 24, type: 'commercial', voltage: '220V', capacity: '450 L', power: '350 W', popular: true, latest: true },
  { name: 'Glass Door Display Freezer', cat: 'freezers', sub: 'display-freezers', brand: 'ColdPeak', price: 2099, compare: 2499, stock: 3, rating: 4.6, reviews: 16, type: 'commercial', voltage: '220V', capacity: '500 L', power: '400 W', flashSale: true },
  { name: 'Chest Freezer 200L', cat: 'freezers', sub: 'chest-freezers', brand: 'ColdPeak', price: 399, compare: 479, stock: 25, rating: 4.4, reviews: 90, type: 'domestic', voltage: '220V', capacity: '200 L', power: '100 W', bestSeller: true },
  { name: 'Chest Freezer 300L', cat: 'freezers', sub: 'chest-freezers', brand: 'ColdPeak', price: 529, compare: 629, stock: 18, rating: 4.5, reviews: 48, type: 'domestic', voltage: '220V', capacity: '300 L', power: '120 W', dealOfWeek: true },

  // Microwaves / Cookers
  { name: 'Microwave Oven 25L', cat: 'home-appliances', sub: 'microwave-ovens', brand: 'HeatLine', price: 159, compare: 199, stock: 18, rating: 4.4, reviews: 76, type: 'domestic', voltage: '220V', capacity: '25 L', power: '900 W', featured: true, bestSeller: true, popular: true, flashSale: true },
  { name: 'Microwave Oven 30L with Grill', cat: 'home-appliances', sub: 'microwave-ovens', brand: 'HeatLine', price: 219, compare: 269, stock: 14, rating: 4.5, reviews: 52, type: 'domestic', voltage: '220V', capacity: '30 L', power: '1000 W', latest: true },
  { name: 'Commercial Microwave 1800W', cat: 'home-appliances', sub: 'microwave-ovens', brand: 'HeatLine', price: 649, compare: 799, stock: 7, rating: 4.6, reviews: 29, type: 'commercial', voltage: '220V', capacity: '34 L', power: '1800 W', featured: true },
  { name: 'Electric Cooker 4 Burner', cat: 'cookers', sub: 'electric-cookers', brand: 'HeatLine', price: 349, compare: 429, stock: 11, rating: 4.3, reviews: 41, type: 'domestic', voltage: '220V', capacity: '4 zones', power: '6.5 kW', popular: true },
  { name: 'Induction Cooker Double', cat: 'cookers', sub: 'electric-cookers', brand: 'HeatLine', price: 189, compare: 239, stock: 30, rating: 4.5, reviews: 112, type: 'domestic', voltage: '220V', capacity: '2 zones', power: '3.5 kW', bestSeller: true, flashSale: true },
  { name: 'Gas Cooker 4 Burner', cat: 'cookers', sub: 'gas-cookers', brand: 'HeatLine', price: 299, compare: 369, stock: 16, rating: 4.4, reviews: 63, type: 'domestic', voltage: 'N/A', capacity: '4 burners', power: 'Gas', dealOfWeek: true },
  { name: 'Commercial Gas Range 6 Burner', cat: 'cookers', sub: 'gas-cookers', brand: 'AB-Pro', price: 1499, compare: 1799, stock: 5, rating: 4.7, reviews: 21, type: 'commercial', voltage: 'N/A', capacity: '6 burners', power: 'Gas', featured: true },

  // Air fryers / Rice / Kettles / Juicers / Blenders
  { name: 'Air Fryer 5.5L', cat: 'small-appliances', sub: 'air-fryers', brand: 'SteamWell', price: 119, compare: 149, stock: 40, rating: 4.6, reviews: 188, type: 'domestic', voltage: '220V', capacity: '5.5 L', power: '1500 W', bestSeller: true, popular: true, flashSale: true },
  { name: 'Air Fryer Oven 12L', cat: 'small-appliances', sub: 'air-fryers', brand: 'SteamWell', price: 179, compare: 229, stock: 22, rating: 4.5, reviews: 74, type: 'domestic', voltage: '220V', capacity: '12 L', power: '1700 W', latest: true },
  { name: 'Electric Rice Cooker 1.8L', cat: 'small-appliances', sub: 'rice-cookers', brand: 'SteamWell', price: 79.99, compare: 99.99, stock: 45, rating: 4.4, reviews: 120, type: 'domestic', voltage: '220V', capacity: '1.8 L', power: '700 W', featured: true, bestSeller: true, popular: true },
  { name: 'Commercial Rice Cooker 10L', cat: 'small-appliances', sub: 'rice-cookers', brand: 'SteamWell', price: 249, compare: 299, stock: 10, rating: 4.6, reviews: 33, type: 'commercial', voltage: '220V', capacity: '10 L', power: '1650 W', dealOfWeek: true },
  { name: 'Electric Kettle 1.7L', cat: 'small-appliances', sub: 'electric-kettles', brand: 'SteamWell', price: 39.99, compare: 49.99, stock: 60, rating: 4.3, reviews: 210, type: 'domestic', voltage: '220V', capacity: '1.7 L', power: '2200 W', popular: true },
  { name: 'Stainless Electric Kettle', cat: 'small-appliances', sub: 'electric-kettles', brand: 'SteamWell', price: 54.99, compare: 69.99, stock: 35, rating: 4.5, reviews: 95, type: 'domestic', voltage: '220V', capacity: '1.5 L', power: '2000 W', latest: true },
  { name: 'Citrus Juicer Pro', cat: 'small-appliances', sub: 'juicers', brand: 'BlendCraft', price: 69, compare: 89, stock: 28, rating: 4.4, reviews: 58, type: 'domestic', voltage: '220V', capacity: '1 L', power: '160 W', flashSale: true },
  { name: 'Slow Juicer Cold Press', cat: 'small-appliances', sub: 'juicers', brand: 'BlendCraft', price: 199, compare: 249, stock: 12, rating: 4.7, reviews: 47, type: 'domestic', voltage: '220V', capacity: '1.2 L', power: '240 W', featured: true },
  { name: 'Electric Blender 1.5L', cat: 'small-appliances', sub: 'blenders', brand: 'BlendCraft', price: 99, compare: 129, stock: 50, rating: 4.5, reviews: 148, type: 'domestic', voltage: '220V', capacity: '1.5 L', power: '1200 W', featured: true, popular: true, dealOfWeek: true },
  { name: 'High Speed Blender 2L', cat: 'small-appliances', sub: 'blenders', brand: 'BlendCraft', price: 169, compare: 209, stock: 20, rating: 4.6, reviews: 81, type: 'domestic', voltage: '220V', capacity: '2 L', power: '1500 W', bestSeller: true },

  // Hoods / Racks / Knives / Storage
  { name: 'Kitchen Hood 90cm', cat: 'ventilation', sub: 'kitchen-hoods', brand: 'OrganizePro', price: 279, compare: 349, stock: 13, rating: 4.3, reviews: 36, type: 'domestic', voltage: '220V', capacity: '600 m³/h', power: '140 W', latest: true },
  { name: 'Commercial Exhaust Hood 120cm', cat: 'ventilation', sub: 'kitchen-hoods', brand: 'AB-Pro', price: 899, compare: 1099, stock: 4, rating: 4.5, reviews: 14, type: 'commercial', voltage: '220V', capacity: '1500 m³/h', power: '370 W', featured: true },
  { name: 'Stainless Dish Rack 2 Tier', cat: 'kitchen-accessories', sub: 'dish-racks', brand: 'OrganizePro', price: 34.99, compare: 44.99, stock: 55, rating: 4.2, reviews: 72, type: 'domestic', voltage: 'N/A', capacity: '2 tiers', power: 'N/A', popular: true },
  { name: 'Expandable Dish Drying Rack', cat: 'kitchen-accessories', sub: 'dish-racks', brand: 'OrganizePro', price: 49.99, compare: 64.99, stock: 32, rating: 4.4, reviews: 40, type: 'domestic', voltage: 'N/A', capacity: 'Extendable', power: 'N/A', latest: true },
  { name: 'Kitchen Knife Set 8pc', cat: 'kitchen-accessories', sub: 'knife-sets', brand: 'EdgeMaster', price: 129, compare: 169, stock: 35, rating: 4.9, reviews: 210, type: 'domestic', voltage: 'N/A', capacity: '8 pcs', power: 'N/A', featured: true, bestSeller: true, popular: true, flashSale: true },
  { name: 'Chef Knife Block Set 15pc', cat: 'kitchen-accessories', sub: 'knife-sets', brand: 'EdgeMaster', price: 189, compare: 239, stock: 18, rating: 4.8, reviews: 96, type: 'domestic', voltage: 'N/A', capacity: '15 pcs', power: 'N/A', dealOfWeek: true },
  { name: 'Storage Containers 10pc Set', cat: 'kitchen-accessories', sub: 'storage-containers', brand: 'OrganizePro', price: 39.99, compare: 54.99, stock: 70, rating: 4.3, reviews: 130, type: 'domestic', voltage: 'N/A', capacity: '10 pcs', power: 'N/A', popular: true },
  { name: 'Kitchen Storage Rack 5 Tier', cat: 'kitchen-accessories', sub: 'storage-containers', brand: 'OrganizePro', price: 69, compare: 89, stock: 40, rating: 4.2, reviews: 33, type: 'domestic', voltage: 'N/A', capacity: '5 tiers', power: 'N/A', latest: true },

  // Cookware / Bakeware / Trolleys
  { name: 'Nonstick Cookware Set 10pc', cat: 'cookware', sub: 'cookware-sets', brand: 'HeatLine', price: 149, compare: 199, stock: 24, rating: 4.5, reviews: 88, type: 'domestic', voltage: 'N/A', capacity: '10 pcs', power: 'N/A', bestSeller: true, featured: true },
  { name: 'Stainless Steel Pot Set', cat: 'cookware', sub: 'cookware-sets', brand: 'HeatLine', price: 179, compare: 229, stock: 15, rating: 4.6, reviews: 54, type: 'domestic', voltage: 'N/A', capacity: '8 pcs', power: 'N/A', dealOfWeek: true },
  { name: 'Bakeware Starter Kit', cat: 'bakeware', sub: 'bakeware-kits', brand: 'HeatLine', price: 59.99, compare: 79.99, stock: 38, rating: 4.4, reviews: 61, type: 'domestic', voltage: 'N/A', capacity: '6 pcs', power: 'N/A', flashSale: true },
  { name: 'Commercial Baking Sheet Pack', cat: 'bakeware', sub: 'bakeware-kits', brand: 'AB-Pro', price: 89, compare: 109, stock: 20, rating: 4.5, reviews: 27, type: 'commercial', voltage: 'N/A', capacity: '5 sheets', power: 'N/A', popular: true },
  { name: 'Kitchen Trolley 3 Shelf', cat: 'kitchen-furniture', sub: 'kitchen-trolleys', brand: 'OrganizePro', price: 119, compare: 149, stock: 16, rating: 4.3, reviews: 39, type: 'domestic', voltage: 'N/A', capacity: '3 shelves', power: 'N/A', latest: true },
  { name: 'Stainless Service Trolley', cat: 'kitchen-furniture', sub: 'kitchen-trolleys', brand: 'AB-Pro', price: 249, compare: 299, stock: 9, rating: 4.6, reviews: 17, type: 'commercial', voltage: 'N/A', capacity: '2 shelves', power: 'N/A', featured: true },

  // Dining / Decor / Lighting
  { name: 'Dining Table Decor Set', cat: 'home-decorations', sub: 'dining-accessories', brand: 'TempoHome', price: 89, compare: 119, stock: 28, rating: 4.5, reviews: 40, type: 'domestic', voltage: 'N/A', capacity: '5 pcs', power: 'N/A', featured: true, latest: true },
  { name: 'Ceramic Dinnerware Set 16pc', cat: 'home-decorations', sub: 'dining-accessories', brand: 'TempoHome', price: 129, compare: 169, stock: 22, rating: 4.6, reviews: 73, type: 'domestic', voltage: 'N/A', capacity: '16 pcs', power: 'N/A', bestSeller: true },
  { name: 'Modern Wall Clock Walnut', cat: 'home-decorations', sub: 'wall-clocks', brand: 'TempoHome', price: 49.99, compare: 69.99, stock: 60, rating: 4.3, reviews: 95, type: 'domestic', voltage: 'Battery', capacity: '35 cm', power: 'N/A', popular: true, dealOfWeek: true },
  { name: 'Silent Wall Clock Metal', cat: 'home-decorations', sub: 'wall-clocks', brand: 'TempoHome', price: 39.99, compare: 54.99, stock: 45, rating: 4.2, reviews: 58, type: 'domestic', voltage: 'Battery', capacity: '30 cm', power: 'N/A', latest: true },
  { name: 'Wall Frame Gallery Set 6pc', cat: 'home-decorations', sub: 'wall-frames', brand: 'TempoHome', price: 69, compare: 89, stock: 30, rating: 4.4, reviews: 34, type: 'domestic', voltage: 'N/A', capacity: '6 frames', power: 'N/A', flashSale: true },
  { name: 'Black Gallery Frame Pack', cat: 'home-decorations', sub: 'wall-frames', brand: 'TempoHome', price: 54.99, compare: 74.99, stock: 26, rating: 4.3, reviews: 29, type: 'domestic', voltage: 'N/A', capacity: '4 frames', power: 'N/A' },
  { name: 'Artificial Plant Olive Tree', cat: 'home-decorations', sub: 'artificial-plants', brand: 'TempoHome', price: 79, compare: 99, stock: 19, rating: 4.5, reviews: 46, type: 'domestic', voltage: 'N/A', capacity: '150 cm', power: 'N/A', popular: true },
  { name: 'Faux Monstera in Pot', cat: 'home-decorations', sub: 'artificial-plants', brand: 'TempoHome', price: 44.99, compare: 59.99, stock: 33, rating: 4.4, reviews: 51, type: 'domestic', voltage: 'N/A', capacity: '90 cm', power: 'N/A', latest: true },
  { name: 'Decorative Accent Bowl Set', cat: 'home-decorations', sub: 'home-decor', brand: 'TempoHome', price: 59, compare: 79, stock: 27, rating: 4.3, reviews: 22, type: 'domestic', voltage: 'N/A', capacity: '3 pcs', power: 'N/A', featured: true },
  { name: 'LED Under Cabinet Light Kit', cat: 'lighting', sub: 'led-lighting', brand: 'OrganizePro', price: 39.99, compare: 54.99, stock: 48, rating: 4.5, reviews: 102, type: 'domestic', voltage: '12V', capacity: '3 strips', power: '24 W', bestSeller: true, popular: true },
  { name: 'LED Pendant Kitchen Light', cat: 'lighting', sub: 'led-lighting', brand: 'OrganizePro', price: 89, compare: 119, stock: 17, rating: 4.4, reviews: 38, type: 'domestic', voltage: '220V', capacity: '1 fixture', power: '18 W', dealOfWeek: true },
  { name: 'Electric Oven 60L Convection', cat: 'home-appliances', sub: 'electric-ovens', brand: 'HeatLine', price: 649, compare: 799, stock: 12, rating: 4.5, reviews: 54, type: 'domestic', voltage: '220V', capacity: '60 L', power: '2.2 kW', flashSale: true, popular: true },
]

function slugify(s) {
  return s.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '')
}

const products = catalog.map((p, idx) => {
  const n = idx + 1
  const id = `p-${String(n).padStart(3, '0')}`
  const slug = slugify(p.name)
  const discount = p.discount ?? Math.round(((p.compare - p.price) / p.compare) * 100)
  const imgBase = slug
  const images = [1, 2, 3, 4].slice(0, n % 2 === 0 ? 4 : 3).map((i) => `/images/products/${imgBase}-${i}.jpg`)
  return {
    id,
    name: p.name,
    slug,
    sku: `ABZ-${slug.slice(0, 3).toUpperCase()}-${String(n).padStart(3, '0')}`,
    barcode: `8901001${String(100000 + n).slice(1)}`,
    brand: p.brand,
    category: p.cat,
    subcategory: p.sub,
    price: p.price,
    compareAtPrice: p.compare,
    discount,
    stock: p.stock,
    rating: p.rating,
    reviewCount: p.reviews,
    featured: !!p.featured,
    bestSeller: !!p.bestSeller,
    latest: !!p.latest,
    popular: !!p.popular,
    dealOfWeek: !!p.dealOfWeek,
    flashSale: !!p.flashSale,
    views: 200 + ((n * 47) % 800),
    color: 'Stainless / Mixed',
    material: p.type === 'commercial' ? 'Stainless Steel' : 'Mixed Materials',
    capacity: p.capacity,
    voltage: p.voltage,
    power: p.power,
    type: p.type,
    images,
    description: `${p.name} from ${p.brand}. Built for ${p.type} kitchens with reliable performance, clear controls, and lasting build quality. Ideal for professional and home use across the AB-2-Z catalog.`,
    specifications: {
      Brand: p.brand,
      Capacity: p.capacity,
      Voltage: p.voltage,
      Power: p.power,
      Type: p.type,
      SKU: `ABZ-${slug.slice(0, 3).toUpperCase()}-${String(n).padStart(3, '0')}`,
      Warranty: p.type === 'commercial' ? '2 years' : '1–2 years',
    },
    features: [
      'Durable construction for daily use',
      'Clear controls and easy cleaning',
      'Energy-conscious design',
      p.type === 'commercial' ? 'Restaurant-ready performance' : 'Home-kitchen friendly footprint',
    ],
    downloads: [
      { name: 'User Manual (PDF)', url: '#' },
      { name: 'Spec Sheet (PDF)', url: '#' },
    ],
    shipping: 'Free shipping over €150. Delivery typically 3–10 business days in Ireland/EU.',
    warranty: p.type === 'commercial' ? '2-year manufacturer warranty.' : '1–2 year warranty depending on model.',
    tags: [p.cat, p.sub, p.brand.toLowerCase(), p.type],
    faqs: [
      { q: 'Is this suitable for my kitchen?', a: `This model is designed for ${p.type} use. Check voltage and capacity in specifications.` },
      { q: 'What is the warranty?', a: p.type === 'commercial' ? '2-year manufacturer warranty.' : '1–2 year warranty depending on model.' },
    ],
    qa: [
      { q: 'What is the delivery estimate?', a: 'Most items ship within 1–3 business days; larger equipment may take longer.' },
      { q: 'Can I return it?', a: 'Yes within 30 days if unused and in original packaging. See refund policy.' },
    ],
  }
})

const brands = [
  { id: 'b1', name: 'AB-Pro', logo: '/images/brands/ab-pro.svg', slug: 'ab-pro' },
  { id: 'b2', name: 'ColdPeak', logo: '/images/brands/coldpeak.svg', slug: 'coldpeak' },
  { id: 'b3', name: 'HeatLine', logo: '/images/brands/heatline.svg', slug: 'heatline' },
  { id: 'b4', name: 'SteamWell', logo: '/images/brands/steamwell.svg', slug: 'steamwell' },
  { id: 'b5', name: 'BlendCraft', logo: '/images/brands/blendcraft.svg', slug: 'blendcraft' },
  { id: 'b6', name: 'EdgeMaster', logo: '/images/brands/edgemaster.svg', slug: 'edgemaster' },
  { id: 'b7', name: 'TempoHome', logo: '/images/brands/tempohome.svg', slug: 'tempohome' },
  { id: 'b8', name: 'OrganizePro', logo: '/images/brands/organizepro.svg', slug: 'organizepro' },
]

const reviews = products.slice(0, 12).flatMap((p, i) => [
  {
    id: `r-${p.id}-1`,
    productId: p.id,
    user: ['Marco R.', 'Elena K.', 'James T.', 'Sofia A.', 'Daniel O.', 'Priya S.'][i % 6],
    rating: Math.min(5, Math.round(p.rating)),
    title: 'Great purchase',
    comment: `Solid ${p.name} — arrived well packed and works as described.`,
    date: '2026-06-15',
    photos: i % 2 === 0 ? [p.images[0]] : [],
    likes: 5 + i,
    adminReply: i % 3 === 0 ? 'Thank you for shopping with AB-2-Z!' : null,
  },
])

const testimonials = [
  { id: 't1', name: 'Sofia Andersson', role: 'Restaurant Owner', avatar: '/images/instagram/avatar-1.svg', rating: 5, text: 'AB-2-Z outfitted our entire prep line. Quality equipment and responsive support.' },
  { id: 't2', name: 'Daniel Okoye', role: 'Home Baker', avatar: '/images/instagram/avatar-2.svg', rating: 5, text: 'The dough machine and oven transformed my weekend baking. Highly recommend.' },
  { id: 't3', name: 'Priya Shah', role: 'Café Manager', avatar: '/images/instagram/avatar-3.svg', rating: 4, text: 'Fast delivery on freezers and fair pricing. Will order again for our second location.' },
]

const coupons = [
  { code: 'WELCOME10', type: 'percent', value: 10, minOrder: 50, label: '10% off orders over €50' },
  { code: 'SAVE25', type: 'fixed', value: 25, minOrder: 200, label: '€25 off orders over €200' },
  { code: 'FREESHIP', type: 'shipping', value: 0, minOrder: 0, label: 'Free shipping' },
  { code: 'GIFT50', type: 'giftcard', value: 50, minOrder: 50, label: '€50 gift card credit' },
]

const out = `/* Auto-generated by scripts/seed-catalog.mjs — ${products.length} products */
export const products = ${JSON.stringify(products, null, 2)}

export const brands = ${JSON.stringify(brands, null, 2)}

export const reviews = ${JSON.stringify(reviews, null, 2)}

export const testimonials = ${JSON.stringify(testimonials, null, 2)}

export const coupons = ${JSON.stringify(coupons, null, 2)}

export const getProductBySlug = (slug) => products.find((p) => p.slug === slug)
export const getProductById = (id) => products.find((p) => p.id === id)
export const getRelatedProducts = (product, limit = 4) =>
  products.filter((p) => p.id !== product.id && (p.category === product.category || p.subcategory === product.subcategory)).slice(0, limit)
export const getFrequentlyBoughtTogether = (product, limit = 3) =>
  products.filter((p) => p.id !== product.id && p.brand === product.brand).slice(0, limit)
export const getTrendingProducts = (limit = 8) =>
  [...products].sort((a, b) => (b.views || 0) - (a.views || 0)).slice(0, limit)
`

fs.writeFileSync(path.join(root, 'src/data/products.js'), out)
fs.writeFileSync(
  path.join(root, 'scripts/product-image-slugs.json'),
  JSON.stringify(
    products.flatMap((p) => p.images.map((img) => path.basename(img).replace(/\.(svg|jpg|jpeg|webp|png)$/i, ''))),
    null,
    2,
  ),
)
console.log(`Wrote ${products.length} products`)

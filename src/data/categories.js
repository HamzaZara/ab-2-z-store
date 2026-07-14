export const categories = [
  {
    id: 'cat-pizza-ovens',
    name: 'Commercial Pizza Ovens',
    slug: 'commercial-pizza-ovens',
    icon: '🍕',
    description: 'Conveyor and deck pizza ovens for restaurants and busy kitchens.',
    image: '/images/categories/commercial-pizza-ovens.jpg',
    banner: '/images/banners/commercial-pizza-ovens.jpg',
    seo: {
      title: 'Commercial Pizza Ovens | AB-2-Z Store',
      description: 'Shop conveyor and deck pizza ovens for commercial kitchens.',
      keywords: 'pizza oven, conveyor oven, deck oven',
    },
    subcategories: [
      { id: 'sub-conveyor', name: 'Conveyor Pizza Ovens', slug: 'conveyor-pizza-ovens', description: 'High-throughput conveyor ovens.', image: '/images/categories/conveyor-pizza-ovens.jpg', children: [] },
      { id: 'sub-deck', name: 'Deck Ovens', slug: 'deck-ovens', description: 'Single and double deck ovens.', image: '/images/categories/deck-ovens.jpg', children: [] },
    ],
  },
  {
    id: 'cat-dough',
    name: 'Dough Machines',
    slug: 'dough-machines',
    icon: '🥖',
    description: 'Pizza dough machines and dough preparation equipment.',
    image: '/images/categories/dough-machines.jpg',
    banner: '/images/banners/dough-machines.jpg',
    seo: {
      title: 'Pizza Dough Machines | AB-2-Z Store',
      description: 'Commercial dough machines and rounders.',
      keywords: 'dough machine, pizza dough',
    },
    subcategories: [
      { id: 'sub-pdm', name: 'Pizza Dough Machines', slug: 'pizza-dough-machines', description: 'Mixers and dough prep.', image: '/images/categories/pizza-dough-machines.jpg', children: [] },
    ],
  },
  {
    id: 'cat-mixers',
    name: 'Mixers',
    slug: 'mixers',
    icon: '🥣',
    description: 'Planetary and spiral mixers for bakeries and kitchens.',
    image: '/images/categories/mixers.jpg',
    banner: '/images/banners/mixers.jpg',
    seo: {
      title: 'Planetary & Spiral Mixers | AB-2-Z Store',
      description: 'Commercial and domestic mixers.',
      keywords: 'planetary mixer, spiral mixer',
    },
    subcategories: [
      { id: 'sub-planetary', name: 'Planetary Mixers', slug: 'planetary-mixers', description: 'Versatile planetary mixers.', image: '/images/categories/planetary-mixers.jpg', children: [] },
      { id: 'sub-spiral', name: 'Spiral Mixers', slug: 'spiral-mixers', description: 'Spiral dough mixers.', image: '/images/categories/spiral-mixers.jpg', children: [] },
    ],
  },
  {
    id: 'cat-freezers',
    name: 'Freezers',
    slug: 'freezers',
    icon: '❄️',
    description: 'Deep, display, and chest freezers for cold storage.',
    image: '/images/categories/freezers.jpg',
    banner: '/images/banners/freezers.jpg',
    seo: {
      title: 'Deep & Display Freezers | AB-2-Z Store',
      description: 'Commercial and home freezers.',
      keywords: 'deep freezer, display freezer, chest freezer',
    },
    subcategories: [
      { id: 'sub-deep', name: 'Deep Freezers', slug: 'deep-freezers', description: 'High-capacity deep freezers.', image: '/images/categories/deep-freezers.jpg', children: [] },
      { id: 'sub-display', name: 'Display Freezers', slug: 'display-freezers', description: 'Glass display freezers.', image: '/images/categories/display-freezers.jpg', children: [] },
      { id: 'sub-chest', name: 'Chest Freezers', slug: 'chest-freezers', description: 'Home and café chest freezers.', image: '/images/categories/chest-freezers.jpg', children: [] },
    ],
  },
  {
    id: 'cat-home',
    name: 'Home Appliances',
    slug: 'home-appliances',
    icon: '🏠',
    description: 'Microwaves, ovens, and everyday home appliances.',
    image: '/images/categories/home-appliances.jpg',
    banner: '/images/banners/home-appliances.jpg',
    seo: {
      title: 'Home Appliances | AB-2-Z Store',
      description: 'Microwave ovens and electric ovens.',
      keywords: 'microwave, electric oven',
    },
    subcategories: [
      { id: 'sub-micro', name: 'Microwave Ovens', slug: 'microwave-ovens', description: 'Domestic and commercial microwaves.', image: '/images/categories/microwave-ovens.jpg', children: [] },
      { id: 'sub-eov', name: 'Electric Ovens', slug: 'electric-ovens', description: 'Convection electric ovens.', image: '/images/categories/electric-ovens.jpg', children: [] },
    ],
  },
  {
    id: 'cat-cookers',
    name: 'Cookers',
    slug: 'cookers',
    icon: '🔥',
    description: 'Electric and gas cookers for home and commercial use.',
    image: '/images/categories/cookers.jpg',
    banner: '/images/banners/cookers.jpg',
    seo: {
      title: 'Electric & Gas Cookers | AB-2-Z Store',
      description: 'Cookers and ranges.',
      keywords: 'electric cooker, gas cooker',
    },
    subcategories: [
      { id: 'sub-elec', name: 'Electric Cookers', slug: 'electric-cookers', description: 'Electric and induction cookers.', image: '/images/categories/electric-cookers.jpg', children: [] },
      { id: 'sub-gas', name: 'Gas Cookers', slug: 'gas-cookers', description: 'Gas cookers and ranges.', image: '/images/categories/gas-cookers.jpg', children: [] },
    ],
  },
  {
    id: 'cat-small',
    name: 'Small Appliances',
    slug: 'small-appliances',
    icon: '⚡',
    description: 'Air fryers, rice cookers, kettles, juicers, and blenders.',
    image: '/images/categories/small-appliances.jpg',
    banner: '/images/banners/small-appliances.jpg',
    seo: {
      title: 'Small Kitchen Appliances | AB-2-Z Store',
      description: 'Air fryers, rice cookers, blenders and more.',
      keywords: 'air fryer, rice cooker, blender, juicer',
    },
    subcategories: [
      { id: 'sub-af', name: 'Air Fryers', slug: 'air-fryers', description: 'Healthy frying with less oil.', image: '/images/categories/air-fryers.jpg', children: [] },
      { id: 'sub-rc', name: 'Rice Cookers', slug: 'rice-cookers', description: 'Electric rice cookers.', image: '/images/categories/rice-cookers.jpg', children: [] },
      { id: 'sub-ek', name: 'Electric Kettles', slug: 'electric-kettles', description: 'Fast-boil kettles.', image: '/images/categories/electric-kettles.jpg', children: [] },
      { id: 'sub-ju', name: 'Juicers', slug: 'juicers', description: 'Citrus and cold-press juicers.', image: '/images/categories/juicers.jpg', children: [] },
      { id: 'sub-bl', name: 'Blenders', slug: 'blenders', description: 'High-speed blenders.', image: '/images/categories/blenders.jpg', children: [] },
    ],
  },
  {
    id: 'cat-vent',
    name: 'Ventilation',
    slug: 'ventilation',
    icon: '💨',
    description: 'Kitchen hoods for home and commercial kitchens.',
    image: '/images/categories/ventilation.jpg',
    banner: '/images/banners/ventilation.jpg',
    seo: {
      title: 'Kitchen Hoods | AB-2-Z Store',
      description: 'Domestic and commercial kitchen hoods.',
      keywords: 'kitchen hood, exhaust',
    },
    subcategories: [
      { id: 'sub-hood', name: 'Kitchen Hoods', slug: 'kitchen-hoods', description: 'Range hoods and exhaust.', image: '/images/categories/kitchen-hoods.jpg', children: [] },
    ],
  },
  {
    id: 'cat-acc',
    name: 'Kitchen Accessories',
    slug: 'kitchen-accessories',
    icon: '🔪',
    description: 'Knives, dish racks, and storage solutions.',
    image: '/images/categories/kitchen-accessories.jpg',
    banner: '/images/banners/kitchen-accessories.jpg',
    seo: {
      title: 'Kitchen Accessories | AB-2-Z Store',
      description: 'Knife sets, dish racks, storage.',
      keywords: 'knife set, dish rack, storage',
    },
    subcategories: [
      { id: 'sub-dr', name: 'Dish Racks', slug: 'dish-racks', description: 'Drying and dish racks.', image: '/images/categories/dish-racks.jpg', children: [] },
      { id: 'sub-ks', name: 'Knife Sets', slug: 'knife-sets', description: 'Professional knife sets.', image: '/images/categories/knife-sets.jpg', children: [] },
      { id: 'sub-sc', name: 'Storage Containers', slug: 'storage-containers', description: 'Containers and racks.', image: '/images/categories/storage-containers.jpg', children: [] },
    ],
  },
  {
    id: 'cat-cookware',
    name: 'Cookware',
    slug: 'cookware',
    icon: '🍳',
    description: 'Pots, pans, and cookware sets.',
    image: '/images/categories/cookware.jpg',
    banner: '/images/banners/cookware.jpg',
    seo: {
      title: 'Cookware | AB-2-Z Store',
      description: 'Durable cookware for home kitchens.',
      keywords: 'cookware, pots pans',
    },
    subcategories: [
      { id: 'sub-cws', name: 'Cookware Sets', slug: 'cookware-sets', description: 'Complete cookware sets.', image: '/images/categories/cookware-sets.jpg', children: [] },
    ],
  },
  {
    id: 'cat-bake',
    name: 'Bakeware',
    slug: 'bakeware',
    icon: '🧁',
    description: 'Baking trays, molds, and kits.',
    image: '/images/categories/bakeware.jpg',
    banner: '/images/banners/bakeware.jpg',
    seo: {
      title: 'Bakeware | AB-2-Z Store',
      description: 'Home and commercial bakeware.',
      keywords: 'bakeware, baking sheets',
    },
    subcategories: [
      { id: 'sub-bk', name: 'Bakeware Kits', slug: 'bakeware-kits', description: 'Bakeware kits and sheets.', image: '/images/categories/bakeware-kits.jpg', children: [] },
    ],
  },
  {
    id: 'cat-furn',
    name: 'Kitchen Furniture',
    slug: 'kitchen-furniture',
    icon: '🗄️',
    description: 'Trolleys and mobile kitchen furniture.',
    image: '/images/categories/kitchen-furniture.jpg',
    banner: '/images/banners/kitchen-furniture.jpg',
    seo: {
      title: 'Kitchen Trolleys | AB-2-Z Store',
      description: 'Service and kitchen trolleys.',
      keywords: 'kitchen trolley',
    },
    subcategories: [
      { id: 'sub-kt', name: 'Kitchen Trolleys', slug: 'kitchen-trolleys', description: 'Rolling kitchen trolleys.', image: '/images/categories/kitchen-trolleys.jpg', children: [] },
    ],
  },
  {
    id: 'cat-decor',
    name: 'Home Decorations',
    slug: 'home-decorations',
    icon: '🖼️',
    description: 'Dining accents, clocks, frames, plants, and décor.',
    image: '/images/categories/home-decorations.jpg',
    banner: '/images/banners/home-decorations.jpg',
    seo: {
      title: 'Home Decorations | AB-2-Z Store',
      description: 'Wall clocks, frames, plants, dining accessories.',
      keywords: 'wall clock, home decor, dining',
    },
    subcategories: [
      { id: 'sub-da', name: 'Dining Accessories', slug: 'dining-accessories', description: 'Table décor and dinnerware.', image: '/images/categories/dining-accessories.jpg', children: [] },
      { id: 'sub-wc', name: 'Wall Clocks', slug: 'wall-clocks', description: 'Decorative wall clocks.', image: '/images/categories/wall-clocks.jpg', children: [] },
      { id: 'sub-wf', name: 'Wall Frames', slug: 'wall-frames', description: 'Gallery and wall frames.', image: '/images/categories/wall-frames.jpg', children: [] },
      { id: 'sub-ap', name: 'Artificial Plants', slug: 'artificial-plants', description: 'Low-maintenance greenery.', image: '/images/categories/artificial-plants.jpg', children: [] },
      { id: 'sub-hd', name: 'Home Decor', slug: 'home-decor', description: 'Accent décor pieces.', image: '/images/categories/home-decor.jpg', children: [] },
    ],
  },
  {
    id: 'cat-light',
    name: 'LED Lighting',
    slug: 'lighting',
    icon: '💡',
    description: 'LED lights for kitchens and living spaces.',
    image: '/images/categories/lighting.jpg',
    banner: '/images/banners/lighting.jpg',
    seo: {
      title: 'LED Lighting | AB-2-Z Store',
      description: 'LED under-cabinet and pendant lighting.',
      keywords: 'LED lighting, kitchen lights',
    },
    subcategories: [
      { id: 'sub-led', name: 'LED Lighting', slug: 'led-lighting', description: 'LED fixtures and kits.', image: '/images/categories/led-lighting.jpg', children: [] },
    ],
  },
]

export const shopByRoom = [
  { name: 'Commercial Kitchen', slug: 'commercial-pizza-ovens', image: '/images/banners/room-commercial.jpg' },
  { name: 'Home Kitchen', slug: 'home-appliances', image: '/images/banners/room-home.jpg' },
  { name: 'Dining Room', slug: 'home-decorations', image: '/images/banners/room-dining.jpg' },
  { name: 'Bakery Prep', slug: 'mixers', image: '/images/banners/room-bakery.jpg' },
]

export const getCategoryBySlug = (slug) => categories.find((c) => c.slug === slug)

export const getSubcategoryBySlug = (categorySlug, subSlug) => {
  const cat = getCategoryBySlug(categorySlug)
  return cat?.subcategories?.find((s) => s.slug === subSlug)
}

export const findCategoryBySubSlug = (subSlug) => {
  for (const c of categories) {
    const sub = c.subcategories?.find((s) => s.slug === subSlug)
    if (sub) return { category: c, subcategory: sub }
  }
  return null
}

export const getAllSubcategories = () =>
  categories.flatMap((c) =>
    (c.subcategories || []).map((s) => ({ ...s, parentSlug: c.slug, parentName: c.name })),
  )

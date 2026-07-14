export const SITE = {
  name: 'AB-2-Z Store',
  domain: 'https://ab-2-z.store',
  tagline: 'Commercial kitchen & home essentials',
  email: 'kabhishek144@yahoo.com',
  phone: '+353871804119',
  phoneDisplay: '+353 87 180 4119',
  address: 'Dublin, Ireland',
  currency: 'EUR',
  currencySymbol: '€',
  timezone: 'Europe/Dublin',
  taxRate: 0.23,
  freeShippingThreshold: 150,
  flatShipping: 9.99,
  expressShipping: 19.99,
  businessHours: {
    weekdays: 'Mon – Fri: 9:00 – 18:00',
    saturday: 'Sat: 10:00 – 16:00',
    sunday: 'Sun: Closed',
  },
  social: {
    facebook: 'https://facebook.com',
    instagram: 'https://instagram.com',
    twitter: 'https://twitter.com',
    youtube: 'https://youtube.com',
  },
}

export const STORAGE_KEYS = {
  cart: 'ab2z_cart',
  wishlist: 'ab2z_wishlist',
  compare: 'ab2z_compare',
  recentlyViewed: 'ab2z_recent',
  searchHistory: 'ab2z_search_history',
  theme: 'ab2z_theme',
  auth: 'ab2z_auth',
  currency: 'ab2z_currency',
  language: 'ab2z_language',
  saveForLater: 'ab2z_save_later',
  notifications: 'ab2z_notifications',
}

export const ORDER_STATUS = [
  'pending',
  'confirmed',
  'processing',
  'delivered',
  'cancelled',
  'refunded',
]

export const POPULAR_SEARCHES = [
  'pizza oven',
  'dough machine',
  'deep freezer',
  'rice cooker',
  'microwave',
  'knife set',
]

export const MAX_COMPARE = 4

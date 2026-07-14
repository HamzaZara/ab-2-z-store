import { writeFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { dirname, join } from 'node:path'

// Lightweight static generator (no Vite import of src). Keep in sync with public routes.
const DOMAIN = 'https://ab-2-z.store'
const paths = [
  '/',
  '/shop',
  '/categories',
  '/deals',
  '/blog',
  '/about',
  '/contact',
  '/faq',
  '/privacy',
  '/terms',
  '/shipping-policy',
  '/refund-policy',
  '/blog/choosing-commercial-pizza-oven',
  '/blog/deep-freezer-buying-tips',
]

const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${paths.map((p) => `  <url><loc>${DOMAIN}${p}</loc><changefreq>weekly</changefreq><priority>${p === '/' ? '1.0' : '0.7'}</priority></url>`).join('\n')}
</urlset>
`

const root = join(dirname(fileURLToPath(import.meta.url)), '..')
writeFileSync(join(root, 'public', 'sitemap.xml'), xml)
console.log('Wrote public/sitemap.xml')

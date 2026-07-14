import { SITE } from '../../constants'
import { categories } from '../../data/categories'
import { products } from '../../data/products'

const staticPaths = [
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
]

export function buildSitemapUrls() {
  const urls = [...staticPaths]
  for (const c of categories) {
    urls.push(`/category/${c.slug}`)
    for (const sub of c.subcategories || []) {
      urls.push(`/category/${c.slug}/${sub.slug}`)
    }
  }
  for (const p of products) {
    urls.push(`/product/${p.slug}`)
  }
  return [...new Set(urls)]
}

export function renderSitemapXml(urls = buildSitemapUrls()) {
  const body = urls
    .map(
      (path) =>
        `  <url><loc>${SITE.domain}${path}</loc><changefreq>weekly</changefreq><priority>${path === '/' ? '1.0' : '0.7'}</priority></url>`,
    )
    .join('\n')
  return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${body}\n</urlset>\n`
}

export function renderRobotsTxt() {
  return `User-agent: *\nAllow: /\nDisallow: /admin\nDisallow: /account\nDisallow: /checkout\nSitemap: ${SITE.domain}/sitemap.xml\n`
}

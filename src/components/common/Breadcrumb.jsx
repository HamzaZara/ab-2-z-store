import { Link } from 'react-router-dom'
import { SITE } from '../../constants'

export default function Breadcrumb({ items = [] }) {
  const all = [{ label: 'Home', to: '/' }, ...items]
  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: all.map((item, i) => ({
      '@type': 'ListItem',
      position: i + 1,
      name: item.label,
      item: item.to ? `${SITE.domain}${item.to}` : undefined,
    })),
  }

  return (
    <nav aria-label="Breadcrumb" className="mb-6 text-sm text-steel">
      <ol className="flex flex-wrap items-center gap-1">
        {all.map((item, i) => (
          <li key={`${item.label}-${i}`} className="flex items-center gap-1">
            {i > 0 && <span className="mx-1 opacity-50">/</span>}
            {item.to && i < all.length - 1 ? (
              <Link to={item.to} className="hover:text-copper">
                {item.label}
              </Link>
            ) : (
              <span className="text-ink dark:text-sand" aria-current="page">
                {item.label}
              </span>
            )}
          </li>
        ))}
      </ol>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
    </nav>
  )
}

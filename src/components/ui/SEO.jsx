import { Helmet } from 'react-helmet-async'
import { SITE } from '../../constants'

export default function SEO({
  title,
  description = SITE.tagline,
  image = '/images/banners/hero-1.jpg',
  path = '',
  type = 'website',
  jsonLd,
}) {
  const fullTitle = title ? `${title} | ${SITE.name}` : SITE.name
  const url = `${SITE.domain}${path}`

  return (
    <Helmet>
      <title>{fullTitle}</title>
      <meta name="description" content={description} />
      <link rel="canonical" href={url} />
      <meta property="og:type" content={type} />
      <meta property="og:title" content={fullTitle} />
      <meta property="og:description" content={description} />
      <meta property="og:url" content={url} />
      <meta property="og:image" content={`${SITE.domain}${image}`} />
      <meta property="og:site_name" content={SITE.name} />
      <meta name="twitter:card" content="summary_large_image" />
      <meta name="twitter:title" content={fullTitle} />
      <meta name="twitter:description" content={description} />
      <meta name="twitter:image" content={`${SITE.domain}${image}`} />
      {jsonLd && (
        <script type="application/ld+json">
          {JSON.stringify(Array.isArray(jsonLd) ? jsonLd : jsonLd)}
        </script>
      )}
    </Helmet>
  )
}

import SEO from '../components/ui/SEO'
import { organizationSchema, websiteSchema } from '../utils/seo/schema'
import HeroSlider from '../components/home/HeroSlider'
import PromoBanners from '../components/home/PromoBanners'
import CategoryIcons from '../components/home/CategoryIcons'
import CategoryCards from '../components/home/CategoryCards'
import ShopByRoom from '../components/home/ShopByRoom'
import ProductSection from '../components/home/ProductSection'
import FlashSale from '../components/home/FlashSale'
import Testimonials from '../components/home/Testimonials'
import Brands from '../components/home/Brands'
import Newsletter from '../components/home/Newsletter'
import InstagramGallery from '../components/home/InstagramGallery'
import FaqPreview from '../components/home/FaqPreview'
import TrustBadges from '../components/common/TrustBadges'
import CountUp from '../components/ui/CountUp'
import { products, getTrendingProducts } from '../data/products'
import { SITE } from '../constants'

export default function Home() {
  const featured = products.filter((p) => p.featured).slice(0, 8)
  const commercial = products.filter((p) => p.type === 'commercial').slice(0, 8)
  const deals = products.filter((p) => p.dealOfWeek || p.flashSale).slice(0, 8)
  const flash = products.filter((p) => p.flashSale).slice(0, 8)
  const trending = getTrendingProducts(8)
  const mostViewed = [...products].sort((a, b) => (b.views || 0) - (a.views || 0)).slice(0, 8)
  const latest = products.filter((p) => p.latest).slice(0, 8)
  const collections = products.filter((p) => p.bestSeller).slice(0, 8)

  return (
    <>
      <SEO
        title="Commercial Kitchen & Home Essentials"
        description={SITE.tagline}
        path="/"
        jsonLd={{
          '@context': 'https://schema.org',
          '@graph': [organizationSchema(), websiteSchema()],
        }}
      />
      <HeroSlider />
      <TrustBadges />
      <PromoBanners />
      <CategoryIcons />

      <section className="container-store grid grid-cols-2 gap-6 py-8 md:grid-cols-4" aria-label="Store stats">
        {[
          [products.length, '+', 'Products'],
          [2400, '+', 'Happy customers'],
          [14, '', 'Categories'],
          [98, '%', 'Satisfaction'],
        ].map(([n, suffix, label]) => (
          <div key={label} className="text-center">
            <p className="font-display text-3xl font-semibold text-copper">
              <CountUp end={n} suffix={suffix} />
            </p>
            <p className="mt-1 text-sm text-steel">{label}</p>
          </div>
        ))}
      </section>

      <ShopByRoom />
      <CategoryCards limit={8} title="Featured collections" />
      <ProductSection
        title="Featured commercial equipment"
        subtitle="Built for restaurants, bakeries, and busy prep lines."
        products={commercial}
        to="/shop?type=commercial"
      />
      <ProductSection title="Featured products" products={featured} />
      <ProductSection title="Today's deals" subtitle="Limited-time offers across the store." products={deals} to="/deals" />
      <FlashSale products={flash} />
      <ProductSection title="Trending now" products={trending} to="/shop?sort=most-popular" />
      <ProductSection title="Most viewed" products={mostViewed} />
      <ProductSection title="Recently added" products={latest} to="/shop?sort=newest" />
      <ProductSection title="Best sellers" products={collections} to="/shop?sort=best-selling" />
      <Testimonials />
      <FaqPreview />
      <Brands />
      <Newsletter />
      <InstagramGallery />
    </>
  )
}

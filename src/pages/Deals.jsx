import SEO from '../components/ui/SEO'
import ProductGrid from '../components/product/ProductGrid'
import FlashSale from '../components/home/FlashSale'
import { products } from '../data/products'

export default function Deals() {
  const flashSale = products.filter((p) => p.flashSale)
  const dealOfWeek = products.filter((p) => p.dealOfWeek)

  return (
    <div>
      <SEO
        title="Deals"
        description="Flash sales and deals of the week at AB-2-Z Store."
        path="/deals"
      />

      <div className="container-store py-10">
        <h1 className="section-title">Deals</h1>
        <p className="section-sub">Limited-time savings on commercial equipment and home essentials.</p>
      </div>

      {flashSale.length > 0 && <FlashSale products={flashSale} />}

      <section className="container-store py-14">
        <h2 className="section-title">Deals of the week</h2>
        <p className="section-sub">Hand-picked weekly offers with lasting value.</p>
        <div className="mt-8">
          <ProductGrid products={dealOfWeek} />
        </div>
      </section>
    </div>
  )
}

import { Link } from 'react-router-dom'
import SEO from '../components/ui/SEO'

export default function ServerError() {
  return (
    <div className="container-store py-20 text-center">
      <SEO title="Server error" path="/500" />
      <p className="text-sm font-semibold text-copper">500</p>
      <h1 className="section-title mt-2">Server error</h1>
      <p className="section-sub mx-auto">We’re working on it. Please try again shortly.</p>
      <div className="mt-8 flex justify-center gap-3">
        <button type="button" className="btn-primary" onClick={() => window.location.reload()}>
          Retry
        </button>
        <Link to="/" className="btn-secondary">
          Home
        </Link>
      </div>
    </div>
  )
}

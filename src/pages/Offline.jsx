import SEO from '../components/ui/SEO'

export default function Offline() {
  return (
    <div className="container-store py-20 text-center">
      <SEO title="Offline" path="/offline" />
      <h1 className="section-title">You are offline</h1>
      <p className="section-sub mx-auto">Check your connection, then retry.</p>
      <button type="button" className="btn-primary mt-6" onClick={() => window.location.reload()}>
        Retry
      </button>
    </div>
  )
}

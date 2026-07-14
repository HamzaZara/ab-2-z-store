import SEO from '../components/ui/SEO'
import { healthSnapshot } from '../config/env'

export default function Health() {
  const health = healthSnapshot()
  return (
    <div className="container-store py-12">
      <SEO title="System health" path="/health" />
      <h1 className="section-title">System health</h1>
      <pre className="mt-6 overflow-auto rounded-xl border border-ink/10 bg-white p-4 text-sm dark:border-sand/10 dark:bg-ink-soft">
        {JSON.stringify(health, null, 2)}
      </pre>
    </div>
  )
}

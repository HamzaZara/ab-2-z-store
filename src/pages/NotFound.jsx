import { Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import SEO from '../components/ui/SEO'

export default function NotFound() {
  return (
    <div className="container-store flex min-h-[60vh] flex-col items-center justify-center py-16 text-center">
      <SEO title="Page not found" path="/404" />
      <motion.p
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        className="font-display text-7xl font-semibold text-copper sm:text-8xl"
      >
        404
      </motion.p>
      <h1 className="section-title mt-4">Page not found</h1>
      <p className="section-sub mx-auto">
        The page you are looking for does not exist or has moved.
      </p>
      <div className="mt-8 flex flex-wrap justify-center gap-3">
        <Link to="/" className="btn-primary">
          Back to home
        </Link>
        <Link to="/shop" className="btn-secondary">
          Browse shop
        </Link>
      </div>
    </div>
  )
}

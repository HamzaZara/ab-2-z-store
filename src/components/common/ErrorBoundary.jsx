import { Component } from 'react'
import { isSupabaseConfigured, requireSupabase } from '../../services/supabase/client'

export default class ErrorBoundary extends Component {
  constructor(props) {
    super(props)
    this.state = { hasError: false, message: '' }
  }

  static getDerivedStateFromError(error) {
    return { hasError: true, message: error?.message || 'Unexpected error' }
  }

  componentDidCatch(error, info) {
    console.error('[ErrorBoundary]', error, info)
    if (isSupabaseConfigured) {
      try {
        const sb = requireSupabase()
        sb.from('error_logs').insert({
          message: error?.message,
          stack: error?.stack,
          path: window.location.pathname,
          meta: { componentStack: info?.componentStack },
        })
      } catch {
        /* ignore */
      }
    }
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="container-store flex min-h-[50vh] flex-col items-center justify-center py-16 text-center">
          <h1 className="section-title">Something went wrong</h1>
          <p className="section-sub mx-auto">{this.state.message}</p>
          <button type="button" className="btn-primary mt-6" onClick={() => window.location.reload()}>
            Retry
          </button>
          <a href="/" className="btn-secondary mt-3">
            Go home
          </a>
        </div>
      )
    }
    return this.props.children
  }
}

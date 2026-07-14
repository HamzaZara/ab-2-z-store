export default function Spinner({ className = 'h-8 w-8' }) {
  return (
    <div
      className={`animate-spin rounded-full border-2 border-copper/30 border-t-copper ${className}`}
      role="status"
      aria-label="Loading"
    />
  )
}

export function ProductSkeleton() {
  return (
    <div className="card-interactive p-3">
      <div className="skeleton aspect-square w-full" />
      <div className="skeleton mt-3 h-4 w-3/4" />
      <div className="skeleton mt-2 h-4 w-1/2" />
      <div className="skeleton mt-3 h-8 w-full" />
    </div>
  )
}

export function PageSkeleton() {
  return (
    <div className="container-store space-y-6 py-10">
      <div className="skeleton h-10 w-1/3" />
      <div className="skeleton h-64 w-full" />
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {Array.from({ length: 8 }).map((_, i) => (
          <ProductSkeleton key={i} />
        ))}
      </div>
    </div>
  )
}

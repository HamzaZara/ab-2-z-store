import { useState } from 'react'
import { Link } from 'react-router-dom'
import { useQuery } from '@tanstack/react-query'
import SEO from '../../components/ui/SEO'
import Spinner from '../../components/ui/Spinner'
import { blogService } from '../../services/blog/blogService'
import { formatDate } from '../../utils/format'

export default function Blog() {
  const [page, setPage] = useState(1)
  const [q, setQ] = useState('')
  const { data, isLoading } = useQuery({
    queryKey: ['blog', page, q],
    queryFn: () => blogService.list({ page, pageSize: 6, query: q }),
  })

  const totalPages = Math.max(1, Math.ceil((data?.count || 0) / 6))

  return (
    <div className="container-store py-10">
      <SEO
        title="Blog"
        description="Kitchen tips, commercial guides, and AB-2-Z news."
        path="/blog"
      />
      <h1 className="section-title">Blog</h1>
      <p className="section-sub">Guides and updates from the AB-2-Z team.</p>
      <form
        className="mt-6 flex max-w-md gap-2"
        onSubmit={(e) => {
          e.preventDefault()
          setPage(1)
        }}
      >
        <input
          className="input-field"
          placeholder="Search articles"
          value={q}
          onChange={(e) => setQ(e.target.value)}
        />
        <button type="submit" className="btn-primary">
          Search
        </button>
      </form>

      {isLoading ? (
        <div className="mt-10 flex justify-center">
          <Spinner />
        </div>
      ) : (
        <div className="mt-8 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {(data?.data || []).map((post) => (
            <article key={post.id} className="card-interactive overflow-hidden">
              <Link to={`/blog/${post.slug}`}>
                <img src={post.featured_image} alt="" className="aspect-[16/10] w-full object-cover" />
              </Link>
              <div className="p-4">
                <p className="text-xs text-steel">{formatDate(post.published_at || post.created_at)}</p>
                <h2 className="mt-1 font-semibold">
                  <Link to={`/blog/${post.slug}`} className="hover:text-copper">
                    {post.title}
                  </Link>
                </h2>
                <p className="mt-2 line-clamp-3 text-sm text-steel">{post.excerpt}</p>
              </div>
            </article>
          ))}
        </div>
      )}

      <div className="mt-8 flex justify-center gap-2">
        {Array.from({ length: totalPages }, (_, i) => (
          <button
            key={i}
            type="button"
            className={`h-10 w-10 rounded-md text-sm font-semibold ${page === i + 1 ? 'bg-copper text-white' : 'bg-white dark:bg-ink-soft'}`}
            onClick={() => setPage(i + 1)}
          >
            {i + 1}
          </button>
        ))}
      </div>
    </div>
  )
}

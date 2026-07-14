import { Link, useParams } from 'react-router-dom'
import { useQuery } from '@tanstack/react-query'
import SEO from '../../components/ui/SEO'
import Breadcrumb from '../../components/common/Breadcrumb'
import Spinner from '../../components/ui/Spinner'
import { blogService } from '../../services/blog/blogService'
import { articleSchema } from '../../utils/seo/schema'
import { formatDate } from '../../utils/format'

export default function BlogDetails() {
  const { slug } = useParams()
  const { data: post, isLoading } = useQuery({
    queryKey: ['blog-post', slug],
    queryFn: () => blogService.getBySlug(slug),
  })
  const { data: related = [] } = useQuery({
    queryKey: ['blog-related', slug],
    queryFn: () => blogService.related(slug),
    enabled: Boolean(slug),
  })

  if (isLoading) {
    return (
      <div className="flex justify-center py-20">
        <Spinner />
      </div>
    )
  }
  if (!post) {
    return (
      <div className="container-store py-20 text-center">
        <h1 className="section-title">Article not found</h1>
        <Link to="/blog" className="btn-primary mt-6 inline-flex">
          Back to blog
        </Link>
      </div>
    )
  }

  return (
    <div className="container-store py-10">
      <SEO
        title={post.seo_title || post.title}
        description={post.seo_description || post.excerpt}
        image={post.featured_image}
        path={`/blog/${post.slug}`}
        type="article"
        jsonLd={articleSchema(post)}
      />
      <Breadcrumb items={[{ label: 'Blog', to: '/blog' }, { label: post.title }]} />
      <article className="mx-auto max-w-3xl">
        <p className="text-sm text-steel">{formatDate(post.published_at || post.created_at)}</p>
        <h1 className="mt-2 font-display text-4xl font-semibold">{post.title}</h1>
        {post.featured_image && (
          <img src={post.featured_image} alt="" className="mt-6 aspect-video w-full rounded-xl object-cover" />
        )}
        <div className="prose mt-8 max-w-none whitespace-pre-wrap text-ink/90 dark:text-sand/90">
          {post.content}
        </div>
        {post.tags?.length > 0 && (
          <div className="mt-8 flex flex-wrap gap-2">
            {post.tags.map((t) => (
              <span key={t} className="badge bg-mist dark:bg-ink">
                #{t}
              </span>
            ))}
          </div>
        )}
      </article>

      {related.length > 0 && (
        <section className="mt-16">
          <h2 className="section-title text-2xl">Related articles</h2>
          <div className="mt-6 grid gap-4 md:grid-cols-3">
            {related.map((r) => (
              <Link key={r.id} to={`/blog/${r.slug}`} className="card-interactive p-4">
                <p className="font-semibold hover:text-copper">{r.title}</p>
                <p className="mt-1 line-clamp-2 text-sm text-steel">{r.excerpt}</p>
              </Link>
            ))}
          </div>
        </section>
      )}
    </div>
  )
}

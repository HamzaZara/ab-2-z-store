import SEO from '../../components/ui/SEO'

/** Reusable simple admin list/table page */
export default function AdminTablePage({ title, path, columns, rows, actions }) {
  return (
    <>
      <SEO title={title} path={path} />
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <h2 className="font-display text-3xl font-semibold">{title}</h2>
        {actions}
      </div>
      <div className="overflow-x-auto rounded-xl border border-ink/10 bg-white dark:border-sand/10 dark:bg-ink-soft">
        <table className="min-w-full text-left text-sm">
          <thead className="border-b border-ink/10 bg-mist/50 dark:border-sand/10 dark:bg-ink">
            <tr>
              {columns.map((c) => (
                <th key={c} className="px-4 py-3 font-semibold">
                  {c}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.map((row, i) => (
              <tr key={i} className="border-b border-ink/5 last:border-0 dark:border-sand/5">
                {row.map((cell, j) => (
                  <td key={j} className="px-4 py-3 align-top">
                    {cell}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  )
}

import { useEffect, useState } from 'react'
import { marketingService } from '../../services/marketing/marketingService'

export default function AnnouncementBar() {
  const [item, setItem] = useState(null)

  useEffect(() => {
    marketingService.listAnnouncements().then((list) => {
      const home = (list || []).find((a) => a.placement === 'homepage' || !a.placement)
      if (home) setItem(home)
    })
  }, [])

  if (!item) return null

  return (
    <div className="bg-copper px-4 py-2 text-center text-sm text-white">
      <strong>{item.title}</strong>
      {item.body ? <span className="opacity-90"> — {item.body}</span> : null}
    </div>
  )
}
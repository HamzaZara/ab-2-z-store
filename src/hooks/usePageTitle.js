import { useEffect } from 'react'
import { SITE } from '../constants'

export function usePageTitle(title) {
  useEffect(() => {
    document.title = title ? `${title} | ${SITE.name}` : SITE.name
  }, [title])
}

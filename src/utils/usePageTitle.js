import { useEffect } from 'react'

const SITE = 'Grandeur Bath'
const DEFAULT_TITLE = 'Grandeur Bath - Luxury Bath and Kitchen Fittings'

// Sets the browser tab title for the current page; without a title it shows the site default
export default function usePageTitle(title) {
  useEffect(() => {
    document.title = typeof title === 'string' && title ? `${title} | ${SITE}` : DEFAULT_TITLE
  }, [title])
}

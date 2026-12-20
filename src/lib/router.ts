import { useEffect, useState } from 'react'

/** Hash routes: #/ , #/check , #/result , #/explore , #/explore/<family> , #/teacher */
export function parseRoute(hash: string): { path: string; anchor: string | null } {
  if (hash.startsWith('#/')) return { path: hash.slice(1), anchor: null }
  if (hash.length > 1) return { path: '/', anchor: hash.slice(1) }
  return { path: '/', anchor: null }
}

export function useRoute() {
  const [hash, setHash] = useState(() => window.location.hash)
  useEffect(() => {
    const on = () => setHash(window.location.hash)
    window.addEventListener('hashchange', on)
    return () => window.removeEventListener('hashchange', on)
  }, [])
  return parseRoute(hash)
}

export function go(path: string) {
  if (window.location.hash === '#' + path) return
  window.location.hash = path
  window.scrollTo({ top: 0 })
}

/** Scroll to a landing-page section, switching to the landing page first if needed. */
export function goSection(id: string) {
  const el = document.getElementById(id)
  if (el && !window.location.hash.startsWith('#/') ) {
    el.scrollIntoView({ behavior: 'smooth', block: 'start' })
    history.replaceState(null, '', '#' + id)
    return
  }
  window.location.hash = id
}

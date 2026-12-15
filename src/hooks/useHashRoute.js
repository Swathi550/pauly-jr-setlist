import { useEffect, useState } from 'react'

export const ROUTES = ['overview', 'details', 'scenes', 'cast', 'callsheet']

function readRoute() {
  const hash = window.location.hash || ''
  const [, first = '', ...rest] = hash.replace(/^#/, '').split('/')
  if (first === 'shared') return { name: 'shared', payload: rest.join('/') }
  return { name: ROUTES.includes(first) ? first : 'overview', payload: null }
}

/** Minimal hash router: links are plain <a href="#/scenes"> and work with back/forward. */
export function useHashRoute() {
  const [route, setRoute] = useState(readRoute)
  useEffect(() => {
    const onChange = () => {
      setRoute(readRoute())
      window.scrollTo?.(0, 0)
    }
    window.addEventListener('hashchange', onChange)
    return () => window.removeEventListener('hashchange', onChange)
  }, [])
  return route
}

export const navigate = (name) => {
  window.location.hash = `#/${name}`
}

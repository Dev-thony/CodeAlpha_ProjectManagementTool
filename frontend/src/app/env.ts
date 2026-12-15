import { z } from 'zod'

const apiOrigin = z.string().refine((value) => {
  try {
    const url = new URL(value)
    return url.origin === value && (url.protocol === 'http:' || url.protocol === 'https:')
  } catch {
    return false
  }
})

export function getApiOrigin() {
  const configured = import.meta.env.VITE_API_ORIGIN
  if (configured === undefined) {
    return import.meta.env.DEV ? 'http://localhost:4000' : window.location.origin
  }

  const result = apiOrigin.safeParse(configured)
  if (!result.success) {
    throw new Error('VITE_API_ORIGIN must be an HTTP(S) origin without a path or trailing slash.')
  }

  return result.data
}

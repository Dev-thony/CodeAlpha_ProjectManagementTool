import { z } from 'zod'

const healthResponse = z.object({
  success: z.literal(true),
  data: z.object({
    service: z.literal('taskflow-api'),
    status: z.literal('ok'),
    timestamp: z.iso.datetime(),
  }),
  requestId: z.uuid(),
})

export async function checkHealth(origin: string, signal: AbortSignal) {
  const controller = new AbortController()
  const cancel = () => controller.abort(signal.reason)
  signal.addEventListener('abort', cancel, { once: true })
  if (signal.aborted) cancel()
  const timeout = window.setTimeout(() => controller.abort(), 5_000)

  try {
    const response = await fetch(new URL('/api/v1/health', origin), {
      headers: { Accept: 'application/json' },
      credentials: 'omit',
      cache: 'no-store',
      signal: controller.signal,
    })
    if (!response.ok) throw new Error('Health request failed')

    return healthResponse.parse(await response.json()).data
  } finally {
    window.clearTimeout(timeout)
    signal.removeEventListener('abort', cancel)
  }
}

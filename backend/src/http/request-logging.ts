import { randomUUID } from 'node:crypto'
import { performance } from 'node:perf_hooks'
import type { RequestHandler } from 'express'
import type { Logger } from 'pino'

export function requestLogging(logger: Logger): RequestHandler {
  return (req, res, next) => {
    const requestId = randomUUID()
    const startedAt = performance.now()
    res.setHeader('X-Request-Id', requestId)

    res.once('close', () => {
      logger.info(
        {
          requestId,
          method: req.method,
          statusCode: res.headersSent ? res.statusCode : null,
          durationMs: Math.round(performance.now() - startedAt),
          completed: res.writableFinished,
        },
        'HTTP request',
      )
    })

    next()
  }
}

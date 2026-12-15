import cors from 'cors'
import express from 'express'
import helmet from 'helmet'
import pino from 'pino'
import type { AppConfig } from './config/env.ts'
import { ApiError, errorHandler, notFound } from './http/errors.ts'
import { requestLogging } from './http/request-logging.ts'

export function createApp(config: AppConfig, logger = pino({ level: config.logLevel })) {
  const app = express()
  const allowedOrigins = new Set(config.corsOrigins)

  app.set('env', config.nodeEnv)
  app.disable('x-powered-by')
  app.use(requestLogging(logger))
  app.use(helmet())
  app.use((_req, res, next) => {
    res.setHeader('Cache-Control', 'no-store')
    res.vary('Origin')
    next()
  })
  app.use(
    cors({
      origin(origin, callback) {
        if (origin === undefined || allowedOrigins.has(origin)) {
          callback(null, origin ?? false)
          return
        }

        callback(new ApiError(403, 'ORIGIN_NOT_ALLOWED', 'Origin is not allowed.'))
      },
      methods: ['GET', 'HEAD', 'OPTIONS'],
      allowedHeaders: ['Content-Type'],
      exposedHeaders: ['X-Request-Id'],
    }),
  )
  app.use(express.json({ limit: '32kb', inflate: false }))

  app.get('/api/v1/health', (_req, res) => {
    res.json({
      success: true,
      data: {
        service: 'taskflow-api',
        status: 'ok',
        timestamp: new Date().toISOString(),
      },
      requestId: res.getHeader('X-Request-Id'),
    })
  })

  app.use(notFound)
  app.use(errorHandler(logger))

  return app
}

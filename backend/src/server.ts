import { createServer } from 'node:http'
import pino from 'pino'
import { createApp } from './app.ts'
import { readConfig } from './config/env.ts'

function start() {
  const config = readConfig(process.env)
  const logger = pino({ level: config.logLevel })
  const server = createServer(
    { requestTimeout: 30_000, headersTimeout: 10_000 },
    createApp(config, logger),
  )

  server.on('error', (error: NodeJS.ErrnoException) => {
    logger.fatal({ code: error.code }, 'HTTP server failed')
    process.exitCode = 1
  })
  server.listen(config.port, config.host, () => {
    logger.info({ host: config.host, port: config.port }, 'HTTP server listening')
  })

  function shutdown(signal: NodeJS.Signals) {
    process.off('SIGTERM', shutdown)
    process.off('SIGINT', shutdown)
    logger.info({ signal }, 'HTTP server shutting down')

    const deadline = setTimeout(() => {
      process.exitCode = 1
      logger.error('HTTP server shutdown exceeded the grace period')
      server.closeAllConnections()
    }, 10_000)
    deadline.unref()

    server.close((error) => {
      clearTimeout(deadline)
      if (error) {
        process.exitCode = 1
        logger.error('HTTP server could not close cleanly')
        return
      }
      logger.info('HTTP server closed')
    })
  }

  process.once('SIGTERM', shutdown)
  process.once('SIGINT', shutdown)
}

try {
  start()
} catch (error) {
  const message = error instanceof Error ? error.message : 'HTTP server initialization failed'
  pino().fatal(message)
  process.exitCode = 1
}

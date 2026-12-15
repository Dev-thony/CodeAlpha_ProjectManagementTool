import type { ErrorRequestHandler, RequestHandler } from 'express'
import type { Logger } from 'pino'

export class ApiError extends Error {
  readonly status: number
  readonly code: string

  constructor(status: number, code: string, message: string) {
    super(message)
    this.status = status
    this.code = code
  }
}

const parserErrors = new Map([
  ['entity.parse.failed', new ApiError(400, 'INVALID_JSON', 'Request body must be valid JSON.')],
  ['entity.too.large', new ApiError(413, 'PAYLOAD_TOO_LARGE', 'Request body exceeds 32 KiB.')],
  ['charset.unsupported', new ApiError(415, 'UNSUPPORTED_MEDIA_TYPE', 'Unsupported charset.')],
  ['encoding.unsupported', new ApiError(415, 'UNSUPPORTED_MEDIA_TYPE', 'Unsupported encoding.')],
  ['request.size.invalid', new ApiError(400, 'INVALID_BODY', 'Request body size is invalid.')],
  ['request.aborted', new ApiError(400, 'INVALID_BODY', 'Request body was interrupted.')],
])

export const notFound: RequestHandler = (_req, _res, next) => {
  next(new ApiError(404, 'NOT_FOUND', 'Route not found.'))
}

export function errorHandler(logger: Logger): ErrorRequestHandler {
  return (error: unknown, _req, res, next) => {
    if (res.headersSent) {
      next(new Error('Response interrupted.'))
      return
    }

    const parserError =
      typeof error === 'object' &&
      error !== null &&
      'type' in error &&
      typeof error.type === 'string'
        ? parserErrors.get(error.type)
        : undefined
    const publicError =
      (error instanceof ApiError ? error : parserError) ??
      new ApiError(500, 'INTERNAL_ERROR', 'An unexpected error occurred.')
    const requestId = res.getHeader('X-Request-Id')

    if (publicError.status >= 500) {
      logger.error({ requestId, code: publicError.code }, 'Request failed')
    }

    res.status(publicError.status).json({
      success: false,
      error: { code: publicError.code, message: publicError.message },
      requestId,
    })
  }
}

import { z } from 'zod'

const origin = z.string().refine((value) => {
  const url = URL.parse(value)
  return url?.origin === value && (url.protocol === 'http:' || url.protocol === 'https:')
}, 'Expected an exact HTTP(S) origin')

const envSchema = z
  .object({
    NODE_ENV: z.enum(['development', 'test', 'production']).default('development'),
    HOST: z.string().trim().min(1).default('127.0.0.1'),
    PORT: z
      .string()
      .regex(/^\d+$/)
      .transform(Number)
      .pipe(z.number().int().min(1).max(65535))
      .default(4000),
    CORS_ORIGINS: z
      .string()
      .transform((value) =>
        value.trim() === '' ? [] : value.split(',').map((item) => item.trim()),
      )
      .pipe(z.array(origin))
      .optional(),
    LOG_LEVEL: z
      .enum(['trace', 'debug', 'info', 'warn', 'error', 'fatal', 'silent'])
      .default('info'),
  })
  .refine((env) => env.NODE_ENV !== 'production' || env.CORS_ORIGINS !== undefined, {
    path: ['CORS_ORIGINS'],
    message: 'Set the production allowlist explicitly',
  })

export function readConfig(env: NodeJS.ProcessEnv) {
  const result = envSchema.safeParse(env)
  if (!result.success) {
    const fields = [...new Set(result.error.issues.map((issue) => issue.path.join('.')))]
    throw new Error(`Invalid backend environment variables: ${fields.join(', ')}`)
  }

  return {
    nodeEnv: result.data.NODE_ENV,
    host: result.data.HOST,
    port: result.data.PORT,
    corsOrigins: result.data.CORS_ORIGINS ?? ['http://localhost:5173', 'http://127.0.0.1:5173'],
    logLevel: result.data.LOG_LEVEL,
  }
}

export type AppConfig = ReturnType<typeof readConfig>

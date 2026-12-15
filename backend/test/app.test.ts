import request from 'supertest'
import { describe, expect, it } from 'vitest'
import { createApp } from '../src/app.ts'
import { readConfig } from '../src/config/env.ts'

const app = createApp(readConfig({ NODE_ENV: 'test', LOG_LEVEL: 'silent' }))
const healthUrl = '/api/v1/health'

describe('TaskFlow HTTP API', () => {
  it('returns application health, a server-generated request ID, and security headers', async () => {
    const response = await request(app)
      .get(healthUrl)
      .set('X-Request-Id', 'client-supplied')
      .expect(200)
      .expect('Content-Type', /application\/json/)
      .expect('X-Content-Type-Options', 'nosniff')
      .expect('Cache-Control', 'no-store')

    const requestId = response.header['x-request-id']
    expect(requestId).toMatch(/^[\da-f-]{36}$/)
    expect(response.header['x-powered-by']).toBeUndefined()
    expect(response.body).toEqual({
      success: true,
      data: {
        service: 'taskflow-api',
        status: 'ok',
        timestamp: expect.any(String),
      },
      requestId,
    })
    expect(new Date(response.body.data.timestamp).toISOString()).toBe(response.body.data.timestamp)
  })

  it('allows the local frontend origin without allowing cookies', async () => {
    const response = await request(app)
      .get(healthUrl)
      .set('Origin', 'http://localhost:5173')
      .expect(200)
      .expect('Access-Control-Allow-Origin', 'http://localhost:5173')
    expect(response.header['access-control-allow-credentials']).toBeUndefined()
  })

  it('rejects origins outside the allowlist', async () => {
    const response = await request(app)
      .get(healthUrl)
      .set('Origin', 'https://outside.example')
      .expect(403)
    expect(response.header['access-control-allow-origin']).toBeUndefined()
    expect(response.body.error.code).toBe('ORIGIN_NOT_ALLOWED')
  })

  it('returns the standard envelope for an unknown route', async () => {
    const response = await request(app).get('/api/v1/unknown').expect(404)
    expect(response.body).toEqual({
      success: false,
      error: { code: 'NOT_FOUND', message: 'Route not found.' },
      requestId: response.header['x-request-id'],
    })
  })

  it('rejects malformed JSON with a public message', async () => {
    const response = await request(app)
      .post('/api/v1/unknown')
      .type('json')
      .send('{"unfinished":')
      .expect(400)
    expect(response.body.error).toEqual({
      code: 'INVALID_JSON',
      message: 'Request body must be valid JSON.',
    })
  })

  it('enforces the JSON body size limit', async () => {
    const response = await request(app)
      .post('/api/v1/unknown')
      .send({ content: 'x'.repeat(32 * 1024) })
      .expect(413)
    expect(response.body.error.code).toBe('PAYLOAD_TOO_LARGE')
  })
})

describe('backend environment', () => {
  it('rejects invalid ports and wildcard origins', () => {
    expect(() => readConfig({ PORT: '0', CORS_ORIGINS: '*' })).toThrow(/PORT.*CORS_ORIGINS/)
  })

  it('requires an explicit production allowlist, including an intentional empty list', () => {
    expect(() => readConfig({ NODE_ENV: 'production' })).toThrow(/CORS_ORIGINS/)
    expect(readConfig({ NODE_ENV: 'production', CORS_ORIGINS: '' }).corsOrigins).toEqual([])
  })
})

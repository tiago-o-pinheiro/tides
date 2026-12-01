import Fastify, { type FastifyInstance, type FastifyRequest } from 'fastify'
import helmet from '@fastify/helmet'
import rateLimit from '@fastify/rate-limit'
import type { TypeBoxTypeProvider } from '@fastify/type-provider-typebox'
import '../core/typebox/register-formats'
import { buildLoggerOptions } from './api-logger/api-logger'
import { registerClientCapabilities } from '../core/client-capability/client-capability'
import { registerCors } from './api-cors/api-cors'
import { registerErrorHandler } from './api-error-handler/api-error-handler'
import { apiRouter } from './api-routers/api.router'
import { assertEmailAuthCodePepper } from '../services/auth/config'
import { verifyAccessToken } from '../services/auth/jwt'
import { assertEmailConfig } from '../services/email/config'

const BEARER_PREFIX = 'Bearer '

export const rateLimitKeyGenerator = async (request: FastifyRequest): Promise<string> => {
  const header = request.headers.authorization
  if (typeof header === 'string' && header.startsWith(BEARER_PREFIX)) {
    const token = header.slice(BEARER_PREFIX.length).trim()
    try {
      const { userId } = await verifyAccessToken(token)
      return userId
    } catch {
      return request.ip
    }
  }
  return request.ip
}

export const buildServer = async (): Promise<FastifyInstance> => {
  assertEmailConfig()
  assertEmailAuthCodePepper()

  const baseApp = Fastify({
    logger: buildLoggerOptions(),
    trustProxy: 1,
  })

  await registerCors(baseApp)

  await baseApp.register(helmet, { contentSecurityPolicy: false })

  await baseApp.register(rateLimit, {
    global: true,
    max: 100,
    timeWindow: '1 minute',
    keyGenerator: rateLimitKeyGenerator,
  })

  registerErrorHandler(baseApp)
  registerClientCapabilities(baseApp)

  const app = baseApp.withTypeProvider<TypeBoxTypeProvider>()

  await app.register(apiRouter, { prefix: '/api' })

  return baseApp
}

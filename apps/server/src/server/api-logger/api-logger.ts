import type { FastifyRequest, FastifyServerOptions } from 'fastify'
import { stdSerializers } from 'pino'
import { redactPrivateRouteIds } from '@tides/helpers'

const isProduction = process.env.NODE_ENV === 'production'

export const LOG_REDACTION = {
  paths: ['text', '*.text', '*.*.text', '*.*.*.text'],
  censor: '[redacted]',
} as const

type PrismaLikeError = Error & {
  code?: unknown
  clientVersion?: unknown
  meta?: { modelName?: unknown; target?: unknown } | undefined
}

const isPrismaClientError = (error: unknown): error is PrismaLikeError =>
  error instanceof Error && error.name.startsWith('PrismaClient')

const stackWithoutMessage = (error: Error): string => {
  const frames = (error.stack ?? '').split('\n').filter((line) => /^\s+at\s/.test(line))
  return [error.name, ...frames].join('\n')
}

const serializePrismaError = (error: PrismaLikeError) => ({
  type: error.name,
  message: '[redacted]',
  code: error.code,
  clientVersion: error.clientVersion,
  modelName: error.meta?.modelName,
  target: error.meta?.target,
  stack: stackWithoutMessage(error),
})

export const serializeLoggedError = (error: unknown) =>
  isPrismaClientError(error) ? serializePrismaError(error) : stdSerializers.err(error as Error)

export const LOG_SERIALIZERS = {
  err: serializeLoggedError,
  req: (request: FastifyRequest) => ({
    method: request.method,
    url: redactPrivateRouteIds(request.url),
    version: String(request.headers['accept-version'] ?? ''),
    host: request.hostname,
    remoteAddress: request.ip,
    remotePort: request.socket?.remotePort ?? 0,
  }),
}

export const buildLoggerOptions = (): NonNullable<FastifyServerOptions['logger']> => {
  if (isProduction) {
    return {
      level: 'info',
      redact: { ...LOG_REDACTION, paths: [...LOG_REDACTION.paths] },
      serializers: LOG_SERIALIZERS,
    }
  }

  return {
    level: 'debug',
    redact: { ...LOG_REDACTION, paths: [...LOG_REDACTION.paths] },
    serializers: LOG_SERIALIZERS,
    transport: {
      target: 'pino-pretty',
      options: {
        colorize: true,
        translateTime: 'HH:MM:ss.l',
        ignore: 'pid,hostname',
      },
    },
  }
}

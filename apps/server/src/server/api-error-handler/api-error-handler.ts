import type { FastifyError, FastifyInstance, FastifyReply, FastifyRequest } from 'fastify'
import { StatusCodes, ReasonPhrases } from 'http-status-codes'
import { DomainError } from '../../core/errors/domain-error'
import { isPoolTimeoutError } from '../../core/errors/prisma-error'

type ErrorBody = { code: string; message: string }

const isFastifyValidationError = (error: unknown): error is FastifyError => {
  return (
    typeof error === 'object' &&
    error !== null &&
    'validation' in error &&
    Array.isArray((error as { validation?: unknown }).validation)
  )
}

const isClientFastifyError = (error: unknown): error is FastifyError & { statusCode: number } => {
  if (typeof error !== 'object' || error === null) return false
  const statusCode = (error as { statusCode?: unknown }).statusCode
  return (
    typeof statusCode === 'number' &&
    statusCode >= StatusCodes.BAD_REQUEST &&
    statusCode < StatusCodes.INTERNAL_SERVER_ERROR
  )
}

export const registerErrorHandler = (app: FastifyInstance): void => {
  app.setErrorHandler((error: unknown, request: FastifyRequest, reply: FastifyReply) => {
    if (isFastifyValidationError(error)) {
      request.log.warn({ err: error, validation: error.validation }, 'Validation error')
      const body: ErrorBody = {
        code: 'VALIDATION_ERROR',
        message: error.message,
      }
      reply.code(StatusCodes.BAD_REQUEST).send(body)
      return
    }

    if (error instanceof DomainError) {
      request.log.info({ err: error, code: error.code }, 'Domain error')
      const body: ErrorBody = {
        code: error.code,
        message: error.message,
      }
      reply.code(error.statusCode).send(body)
      return
    }

    if (isClientFastifyError(error)) {
      request.log.info({ err: error, statusCode: error.statusCode }, 'Client error')
      const isRateLimited = error.statusCode === StatusCodes.TOO_MANY_REQUESTS
      const body: ErrorBody = {
        code: isRateLimited ? 'RATE_LIMITED' : error.code ?? 'CLIENT_ERROR',
        message: error.message,
      }
      reply.code(error.statusCode).send(body)
      return
    }

    if (isPoolTimeoutError(error)) {
      request.log.error({ err: error, event: 'db.pool.exhausted' }, 'Prisma connection pool exhausted')
      const body: ErrorBody = {
        code: 'SERVICE_UNAVAILABLE',
        message: ReasonPhrases.SERVICE_UNAVAILABLE,
      }
      reply.code(StatusCodes.SERVICE_UNAVAILABLE).send(body)
      return
    }

    request.log.error({ err: error }, 'Unhandled error')
    const body: ErrorBody = {
      code: 'INTERNAL_ERROR',
      message: ReasonPhrases.INTERNAL_SERVER_ERROR,
    }
    reply.code(StatusCodes.INTERNAL_SERVER_ERROR).send(body)
  })
}

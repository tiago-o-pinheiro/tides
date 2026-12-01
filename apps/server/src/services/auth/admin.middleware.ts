import type { FastifyReply, FastifyRequest, preHandlerAsyncHookHandler } from 'fastify'
import { StatusCodes } from 'http-status-codes'
import { DomainError } from '../../core/errors/domain-error'
import { adminEmails } from './config'
import { verifyAdminToken } from './jwt'

const BEARER_PREFIX = 'Bearer '

const extractToken = (header: string | undefined): string | null => {
  if (!header || !header.startsWith(BEARER_PREFIX)) return null
  const token = header.slice(BEARER_PREFIX.length).trim()
  return token.length > 0 ? token : null
}

export const adminAuthMiddleware: preHandlerAsyncHookHandler = async (
  request: FastifyRequest,
  _reply: FastifyReply,
): Promise<void> => {
  const token = extractToken(request.headers.authorization)
  if (!token) {
    throw new DomainError({
      code: 'UNAUTHENTICATED',
      message: 'Missing or malformed Authorization header',
      statusCode: StatusCodes.UNAUTHORIZED,
    })
  }

  let email: string
  try {
    ;({ email } = await verifyAdminToken(token))
  } catch (_error) {
    throw new DomainError({
      code: 'UNAUTHENTICATED',
      message: 'Invalid or expired admin token',
      statusCode: StatusCodes.UNAUTHORIZED,
    })
  }

  if (!adminEmails().has(email)) {
    throw new DomainError({
      code: 'FORBIDDEN',
      message: 'This account is not authorized for the admin dashboard.',
      statusCode: StatusCodes.FORBIDDEN,
    })
  }
}

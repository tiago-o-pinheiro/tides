import type { FastifyReply, FastifyRequest, preHandlerAsyncHookHandler } from 'fastify'
import { StatusCodes } from 'http-status-codes'
import { DomainError } from '../../core/errors/domain-error'
import { SessionRepository } from '../../modules/auth/repositories/session.repository'
import { UserRepository } from '../../modules/auth/repositories/user.repository'
import { recordClientSighting } from './client-sighting'
import { verifyAccessToken } from './jwt'

const BEARER_PREFIX = 'Bearer '
const SESSION_ACTIVITY_THROTTLE_MS = 60 * 60 * 1000

const userRepository = new UserRepository()
const sessionRepository = new SessionRepository()

const extractToken = (header: string | undefined): string | null => {
  if (!header || !header.startsWith(BEARER_PREFIX)) return null
  const token = header.slice(BEARER_PREFIX.length).trim()
  return token.length > 0 ? token : null
}

const touchSessionActivity = (userId: string, headers: FastifyRequest['headers']): void => {
  const throttledBefore = new Date(Date.now() - SESSION_ACTIVITY_THROTTLE_MS)
  sessionRepository
    .updateMany({
      where: { userId, revokedAt: null, lastUsedAt: { lt: throttledBefore } },
      data: { lastUsedAt: new Date() },
    })
    .then(({ count }) => {
      if (count > 0) recordClientSighting(userId, headers)
    })
    .catch(() => {})
}

export const authMiddleware: preHandlerAsyncHookHandler = async (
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
  let userId: string
  let tokenVersion: number
  try {
    ;({ userId, tokenVersion } = await verifyAccessToken(token))
  } catch (_error) {
    throw new DomainError({
      code: 'UNAUTHENTICATED',
      message: 'Invalid or expired access token',
      statusCode: StatusCodes.UNAUTHORIZED,
    })
  }

  const user = await userRepository.getUnique({
    where: { id: userId },
    select: { tokenVersion: true },
  })
  if (!user || user.tokenVersion !== tokenVersion) {
    throw new DomainError({
      code: 'UNAUTHENTICATED',
      message: 'Invalid or expired access token',
      statusCode: StatusCodes.UNAUTHORIZED,
    })
  }

  touchSessionActivity(userId, request.headers)
  request.user = { id: userId }
}

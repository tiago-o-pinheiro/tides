import type { FastifyReply, FastifyRequest, onRequestAsyncHookHandler } from 'fastify'
import { StatusCodes } from 'http-status-codes'
import { DomainError } from '../../../core/errors/domain-error'
import { emailAuthConfig } from '../../../services/auth/config'

// At onRequest, so the refusal lands before the body is parsed and before any
// use-case runs. That is what keeps `register`, `forgot` and `resend-confirmation`
// indistinguishable while the lever is pulled: none of them reaches a lookup, so
// none of them can differ by address, and all six answer the same three bytes of
// code and message.
//
// SERVICE_UNAVAILABLE rather than NOT_FOUND or FORBIDDEN: the routes exist and
// the caller did nothing wrong. This is a temporary server-side decision, which
// is precisely what 503 means, and the honest status is the one an operator
// reading logs during an incident needs. Nothing in the client queues auth
// requests — the outbox carries only mood, profile and questions writes — so
// there is no retry loop to provoke, which is the reason the questions gate had
// to choose 404 and this one does not.
export const requireEmailAuthEnabled: onRequestAsyncHookHandler = async (
  _request: FastifyRequest,
  _reply: FastifyReply,
): Promise<void> => {
  if (emailAuthConfig.enabled()) return

  throw new DomainError({
    code: 'EMAIL_AUTH_UNAVAILABLE',
    message: 'Email sign-in is temporarily unavailable.',
    statusCode: StatusCodes.SERVICE_UNAVAILABLE,
  })
}

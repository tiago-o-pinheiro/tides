import type { FastifyReply, FastifyRequest, preHandlerAsyncHookHandler } from 'fastify'
import { StatusCodes } from 'http-status-codes'
import { DomainError } from '../../../core/errors/domain-error'
import { ReadQuestionsConsentUseCase } from '../use-cases/read-questions-consent.use-case'

declare module 'fastify' {
  interface FastifyContextConfig {
    questionsConsentExempt?: boolean
  }
}

// Registered for the whole plugin rather than named per route, so a route added
// later is gated by default and has to opt out in writing. The opposite shape —
// listing the routes that need the gate — leaves the next one open, and a gate
// the client alone enforces is not a gate at all.
export const requireQuestionsConsent: preHandlerAsyncHookHandler = async (
  request: FastifyRequest,
  _reply: FastifyReply,
): Promise<void> => {
  if (request.routeOptions.config.questionsConsentExempt === true) return

  const consent = await new ReadQuestionsConsentUseCase().execute(request.user.id)
  if (consent.standing === 'granted') return

  throw new DomainError({
    code: 'QUESTIONS_CONSENT_MISSING',
    message: 'These questions have not been consented to.',
    statusCode: StatusCodes.FORBIDDEN,
  })
}

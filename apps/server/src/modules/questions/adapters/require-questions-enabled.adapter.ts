import type { FastifyReply, FastifyRequest, onRequestAsyncHookHandler } from 'fastify'
import { StatusCodes } from 'http-status-codes'
import { DomainError } from '../../../core/errors/domain-error'
import { questionsConfig } from '../../../services/questions/config'

// Registered for the whole plugin and ahead of the auth middleware: a dark
// server refuses before it reads a token or touches the database, and a route
// added later is dark by default rather than open by omission.
//
// NOT_FOUND rather than FORBIDDEN, because while the flag is off the feature
// does not exist — and because the client's outbox treats 403 as transient and
// would retry a queued response against a dark server forever.
export const requireQuestionsEnabled: onRequestAsyncHookHandler = async (
  _request: FastifyRequest,
  _reply: FastifyReply,
): Promise<void> => {
  if (questionsConfig.enabled()) return

  throw new DomainError({
    code: 'QUESTIONS_UNAVAILABLE',
    message: 'These questions are not available.',
    statusCode: StatusCodes.NOT_FOUND,
  })
}

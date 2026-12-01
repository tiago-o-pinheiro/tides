import type { FastifyPluginCallback } from 'fastify'
import { authMiddleware } from '../../../services/auth/auth.middleware'
import { requireQuestionsConsent } from '../adapters/require-questions-consent.adapter'
import { requireQuestionsEnabled } from '../adapters/require-questions-enabled.adapter'
import {
  GetQuestionsStateDto,
  RecordQuestionResponseDto,
  RecordQuestionsConsentDto,
} from '../dtos/questions.dtos'
import { QuestionsHandler } from '../handlers/questions.handler'

// The two exempt routes are the only ones a user with no consent record may
// reach: the one that records the decision, and the one that reports it back so
// the client can tell it has none. Everything else in this plugin is gated.
//
// The availability gate sits above all of it and has no exemption: while the
// feature is dark there is nothing to consent to and nothing to report.
export const questionsRouter: FastifyPluginCallback = (app, _opts, done) => {
  app.addHook('onRequest', requireQuestionsEnabled)
  app.addHook('onRequest', authMiddleware)
  app.addHook('preHandler', requireQuestionsConsent)

  const handler = new QuestionsHandler()
  app.post(
    '/consent',
    { schema: RecordQuestionsConsentDto, config: { questionsConsentExempt: true } },
    handler.recordConsent,
  )
  app.get(
    '/state',
    { schema: GetQuestionsStateDto, config: { questionsConsentExempt: true } },
    handler.getState,
  )
  app.post('/responses', { schema: RecordQuestionResponseDto }, handler.record)

  done()
}

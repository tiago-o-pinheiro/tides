import type { FastifyPluginCallback } from 'fastify'
import { authMiddleware } from '../../../services/auth/auth.middleware'
import { GetDayExtrasDto, SetEntryLabelRemovedDto } from '../dtos/day-extras.dtos'
import { PostReplyDto } from '../dtos/reply.dtos'
import { DropThreadOfferDto, SetThreadChoiceDto } from '../dtos/thread.dtos'
import { DayExtrasHandler } from '../handlers/day-extras.handler'
import { ReplyHandler } from '../handlers/reply.handler'
import { ThreadHandler } from '../handlers/thread.handler'

const REPLY_RATE_LIMIT = { max: 6, timeWindow: '1 minute' } as const

export const dayPageRouter: FastifyPluginCallback = (app, _opts, done) => {
  app.addHook('onRequest', authMiddleware)
  const threadHandler = new ThreadHandler()
  const replyHandler = new ReplyHandler()
  const dayExtrasHandler = new DayExtrasHandler()
  app.get('/:id/day', { schema: GetDayExtrasDto }, dayExtrasHandler.getExtras)
  app.put('/:id/labels/:labelId', { schema: SetEntryLabelRemovedDto }, dayExtrasHandler.setLabelRemoved)
  app.put('/:id/thread', { schema: SetThreadChoiceDto }, threadHandler.setChoice)
  app.delete('/:id/thread', { schema: DropThreadOfferDto }, threadHandler.dropOffer)
  app.post('/:id/replies', { schema: PostReplyDto, config: { rateLimit: REPLY_RATE_LIMIT } }, replyHandler.post)
  done()
}

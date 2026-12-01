import type { FastifyPluginCallback } from 'fastify'
import { authMiddleware } from '../../../services/auth/auth.middleware'
import {
  DismissEssayDto,
  GetEssayStatesDto,
  GetEssaysDto,
  PinEssayDto,
  UndismissEssayDto,
  UnpinEssayDto,
} from '../dtos/essays.dtos'
import { EssaysHandler } from '../handlers/essays.handler'

export const essaysRouter: FastifyPluginCallback = (app, _opts, done) => {
  app.addHook('onRequest', authMiddleware)

  const handler = new EssaysHandler()
  app.get('', { schema: GetEssaysDto }, handler.getMany)
  app.get('/state', { schema: GetEssayStatesDto }, handler.getStates)
  app.put('/:id/pin', { schema: PinEssayDto }, handler.pin)
  app.delete('/:id/pin', { schema: UnpinEssayDto }, handler.unpin)
  app.put('/:id/dismiss', { schema: DismissEssayDto }, handler.dismiss)
  app.delete('/:id/dismiss', { schema: UndismissEssayDto }, handler.undismiss)

  done()
}

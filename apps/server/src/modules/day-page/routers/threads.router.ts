import type { FastifyPluginCallback } from 'fastify'
import { authMiddleware } from '../../../services/auth/auth.middleware'
import { DropThreadDto, GetKeptThreadDto, GetOpenThreadsDto } from '../dtos/thread.dtos'
import { ThreadHandler } from '../handlers/thread.handler'

export const threadsRouter: FastifyPluginCallback = (app, _opts, done) => {
  app.addHook('onRequest', authMiddleware)
  const handler = new ThreadHandler()
  app.get('/open', { schema: GetOpenThreadsDto }, handler.getOpen)
  app.get('/kept', { schema: GetKeptThreadDto }, handler.getKept)
  app.delete('/:id', { schema: DropThreadDto }, handler.drop)
  done()
}

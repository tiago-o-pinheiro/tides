import type { FastifyPluginCallback } from 'fastify'
import { authMiddleware } from '../../../services/auth/auth.middleware'
import { EchoesOverviewHandler } from '../handlers/echoes-overview.handler'
import { GetEchoesOverviewDto } from '../schemas/echoes-overview.schema'

export const echoesRouter: FastifyPluginCallback = (app, _opts, done) => {
  app.addHook('onRequest', authMiddleware)
  app.get('/overview', { schema: GetEchoesOverviewDto }, new EchoesOverviewHandler().get)
  done()
}

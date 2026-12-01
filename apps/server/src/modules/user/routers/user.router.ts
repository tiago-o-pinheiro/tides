import type { FastifyPluginCallback } from 'fastify'
import { authMiddleware } from '../../../services/auth/auth.middleware'
import { DeleteMeDto, ExportMeDto, GetMeDto, RecordTermsDto, UpdateMeDto } from '../dtos/user.dtos'
import { UserHandler } from '../handlers/user.handler'

export const userRouter: FastifyPluginCallback = (app, _opts, done) => {
  app.addHook('onRequest', authMiddleware)

  const handler = new UserHandler()
  app.get('', { schema: GetMeDto }, handler.getMe)
  app.patch('', { schema: UpdateMeDto }, handler.updateMe)
  app.post('/terms', { schema: RecordTermsDto }, handler.recordTerms)
  app.get('/export', { schema: ExportMeDto }, handler.exportMe)
  app.delete('', { schema: DeleteMeDto }, handler.deleteMe)

  done()
}

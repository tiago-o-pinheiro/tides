import type { FastifyPluginCallback } from 'fastify'
import { authMiddleware } from '../../../services/auth/auth.middleware'
import {
  DeleteAwarenessDto,
  GetAwarenessViewDto,
  PostAwarenessClaimDto,
  PostAwarenessConsentDto,
} from '../dtos/awareness.dtos'
import { AwarenessHandler } from '../handlers/awareness.handler'

export const awarenessRouter: FastifyPluginCallback = (app, _opts, done) => {
  app.addHook('onRequest', authMiddleware)

  const handler = new AwarenessHandler()
  app.get('', { schema: GetAwarenessViewDto }, handler.getView)
  app.post('/claims', { schema: PostAwarenessClaimDto }, handler.postClaim)
  app.post('/consent', { schema: PostAwarenessConsentDto }, handler.postConsent)
  app.delete('', { schema: DeleteAwarenessDto }, handler.erase)

  done()
}

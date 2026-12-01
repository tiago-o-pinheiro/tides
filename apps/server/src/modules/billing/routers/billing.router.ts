import { type FastifyPluginCallback } from 'fastify'
import { RevenueCatWebhookDto } from '../dtos/billing.dtos'
import { BillingHandler } from '../handlers/billing.handler'

export const billingRouter: FastifyPluginCallback = (app, _opts, done) => {
  const handler = new BillingHandler()
  app.post('', { schema: RevenueCatWebhookDto }, handler.revenueCatWebhook)
  done()
}

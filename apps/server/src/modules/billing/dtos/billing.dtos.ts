import { Type } from '@sinclair/typebox'
import { RevenueCatWebhookBody } from '../schemas/billing.schema'

export const RevenueCatWebhookDto = {
  tags: ['Billing'],
  description: 'Receive RevenueCat subscription lifecycle events and reconcile entitlement.',
  body: RevenueCatWebhookBody,
  response: {
    200: Type.Object({ received: Type.Boolean() }),
  },
} as const

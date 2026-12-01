import { StatusCodes } from 'http-status-codes'
import { DomainError } from '../../../core/errors/domain-error'
import { type FastifyHandler } from '../../../core/types/fastify.types'
import { isWebhookAuthorized } from '../adapters/verify-webhook-secret'
import { ProcessRevenueCatWebhookUseCase } from '../use-cases/process-revenuecat-webhook.use-case'
import { type RevenueCatWebhookDto } from '../dtos/billing.dtos'

export class BillingHandler {
  revenueCatWebhook: FastifyHandler<typeof RevenueCatWebhookDto> = async (request, reply) => {
    const authorized = isWebhookAuthorized(
      request.headers.authorization,
      process.env['REVENUECAT_WEBHOOK_AUTH'],
    )
    if (!authorized) {
      throw new DomainError({
        code: 'UNAUTHENTICATED',
        message: 'Invalid or missing RevenueCat webhook secret',
        statusCode: StatusCodes.UNAUTHORIZED,
      })
    }

    await new ProcessRevenueCatWebhookUseCase().execute(request.body.event, request.log)
    reply.code(StatusCodes.OK).send({ received: true })
  }
}

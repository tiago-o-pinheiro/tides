import { describe, it, expect, vi, beforeEach } from 'vitest'
import type { FastifyReply } from 'fastify'
import { StatusCodes } from 'http-status-codes'
import { DomainError } from '../../../core/errors/domain-error'

const { executeSpy } = vi.hoisted(() => ({ executeSpy: vi.fn(async () => undefined) }))

vi.mock('../use-cases/process-revenuecat-webhook.use-case', () => ({
  ProcessRevenueCatWebhookUseCase: class {
    execute = executeSpy
  },
}))

import { BillingHandler } from './billing.handler'

const SECRET = 'shared-webhook-secret'

type WebhookRequest = Parameters<BillingHandler['revenueCatWebhook']>[0]

const buildRequest = (authorization: string | undefined): WebhookRequest =>
  ({
    headers: authorization === undefined ? {} : { authorization },
    body: { event: { id: 'evt_1', type: 'INITIAL_PURCHASE', app_user_id: 'user-1' } },
  }) as unknown as WebhookRequest

const buildReply = (): FastifyReply & { statusCode: number; payload: unknown } => {
  const reply = {
    statusCode: 0,
    payload: undefined as unknown,
    code(code: number) {
      reply.statusCode = code
      return reply
    },
    send(payload: unknown) {
      reply.payload = payload
      return reply
    },
  }
  return reply as unknown as FastifyReply & { statusCode: number; payload: unknown }
}

describe('[BillingHandler] revenueCatWebhook', () => {
  beforeEach(() => {
    executeSpy.mockReset().mockResolvedValue(undefined)
    process.env['REVENUECAT_WEBHOOK_AUTH'] = SECRET
  })

  it('Given the correct Authorization secret, should process the event and reply 200', async () => {
    const reply = buildReply()
    await new BillingHandler().revenueCatWebhook(buildRequest(SECRET), reply)

    expect(executeSpy).toHaveBeenCalledTimes(1)
    expect(reply.statusCode).toBe(StatusCodes.OK)
    expect(reply.payload).toEqual({ received: true })
  })

  it('Given a wrong Authorization secret, should throw 401 and not process the event', async () => {
    const reply = buildReply()
    await expect(
      new BillingHandler().revenueCatWebhook(buildRequest('wrong-secret'), reply),
    ).rejects.toMatchObject({ statusCode: StatusCodes.UNAUTHORIZED })

    expect(executeSpy).not.toHaveBeenCalled()
  })

  it('Given an absent Authorization header, should throw 401 and not process the event', async () => {
    const reply = buildReply()
    await expect(
      new BillingHandler().revenueCatWebhook(buildRequest(undefined), reply),
    ).rejects.toBeInstanceOf(DomainError)

    expect(executeSpy).not.toHaveBeenCalled()
  })

  it('Given an unset expected secret (env missing), should fail closed with 401', async () => {
    delete process.env['REVENUECAT_WEBHOOK_AUTH']
    const reply = buildReply()
    await expect(
      new BillingHandler().revenueCatWebhook(buildRequest(SECRET), reply),
    ).rejects.toMatchObject({ statusCode: StatusCodes.UNAUTHORIZED })

    expect(executeSpy).not.toHaveBeenCalled()
  })
})

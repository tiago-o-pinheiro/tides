import { beforeEach, describe, expect, it, vi } from 'vitest'
import type { FastifyReply, FastifyRequest } from 'fastify'

const readConsentSpy = vi.fn()

vi.mock('../use-cases/read-questions-consent.use-case', () => ({
  ReadQuestionsConsentUseCase: class {
    execute = readConsentSpy
  },
}))

const { requireQuestionsConsent } = await import('./require-questions-consent.adapter')

const request = (config: Record<string, unknown>): FastifyRequest =>
  ({ user: { id: 'user-1' }, routeOptions: { config } }) as unknown as FastifyRequest

const reply = {} as FastifyReply

const run = (config: Record<string, unknown> = {}): Promise<void> =>
  requireQuestionsConsent.call(undefined as never, request(config), reply) as Promise<void>

describe('[requireQuestionsConsent]', () => {
  beforeEach(() => {
    readConsentSpy.mockReset().mockResolvedValue({
      standing: 'granted',
      decidedAt: '2026-08-01T10:00:00.000Z',
      version: 'consent:2',
    })
  })

  it('Given a granted consent, should let the request through', async () => {
    await expect(run()).resolves.toBeUndefined()
  })

  it('Given a route carrying no exemption at all, should still consult the record — a new route is gated by its silence, not opened by it', async () => {
    readConsentSpy.mockResolvedValue({
      standing: 'never-asked',
      decidedAt: null,
      version: null,
    })

    await expect(run()).rejects.toMatchObject({
      code: 'QUESTIONS_CONSENT_MISSING',
      statusCode: 403,
    })
  })

  it('Given a recorded refusal, should refuse the request', async () => {
    readConsentSpy.mockResolvedValue({
      standing: 'refused',
      decidedAt: '2026-08-01T10:00:00.000Z',
      version: 'consent:2',
    })

    await expect(run()).rejects.toMatchObject({ code: 'QUESTIONS_CONSENT_MISSING' })
  })

  it('Given an exempt route, should let it through without reading the record at all', async () => {
    readConsentSpy.mockResolvedValue({
      standing: 'never-asked',
      decidedAt: null,
      version: null,
    })

    await expect(run({ questionsConsentExempt: true })).resolves.toBeUndefined()
    expect(readConsentSpy).not.toHaveBeenCalled()
  })

  it('Given an exemption that is not literally true, should gate the route — a truthy value must not open it', async () => {
    readConsentSpy.mockResolvedValue({
      standing: 'never-asked',
      decidedAt: null,
      version: null,
    })

    await expect(run({ questionsConsentExempt: 'yes' })).rejects.toMatchObject({
      code: 'QUESTIONS_CONSENT_MISSING',
    })
  })
})

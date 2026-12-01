import { describe, it, expect, vi, beforeEach } from 'vitest'
import type { FastifyReply } from 'fastify'
import { parseClientCapabilities } from '../../../core/client-capability/client-capability'

const spies = vi.hoisted(() => ({ getMe: vi.fn(), updateMe: vi.fn(), exportMe: vi.fn() }))

vi.mock('../use-cases/get-me.use-case', () => ({
  GetMeUseCase: class {
    execute = spies.getMe
  },
}))
vi.mock('../use-cases/update-me.use-case', () => ({
  UpdateMeUseCase: class {
    execute = spies.updateMe
  },
}))
vi.mock('../use-cases/export-me.use-case', () => ({
  ExportMeUseCase: class {
    execute = spies.exportMe
  },
}))

import { UserHandler } from './user.handler'

const NATAL_CHART = { planets: { sun: { sign: 'Capricorn' }, moon: { sign: 'Pisces' } } }

const USER = {
  id: 'user-1',
  email: 'mara@example.com',
  birthDate: '1990-01-01',
  birthTime: '12:00',
  birthPlace: 'Barcelona',
  birthPlaceLat: 41.38,
  birthPlaceLng: 2.17,
  natalChart: NATAL_CHART,
  astrologyEnabled: true,
  isPremium: false,
}

const EXPORT = {
  user: USER,
  entries: [{ id: 'entry-1', astroSnapshot: { moonSign: 'Pisces' } }],
}

const requestWith = (headers: Record<string, string>, body: Record<string, unknown> = {}) =>
  ({
    user: { id: 'user-1' },
    body,
    log: {},
    clientCapabilities: parseClientCapabilities(headers),
  }) as never

const buildReply = () => {
  const reply = {
    payload: undefined as unknown,
    code: () => reply,
    send: (payload: unknown) => {
      reply.payload = payload
      return reply
    },
  }
  return reply as unknown as FastifyReply & { payload: unknown }
}

describe('[UserHandler] astrology capability', () => {
  beforeEach(() => {
    spies.getMe.mockReset().mockResolvedValue(USER)
    spies.updateMe.mockReset().mockResolvedValue(USER)
    spies.exportMe.mockReset().mockResolvedValue(EXPORT)
  })

  describe.each(['getMe', 'updateMe'] as const)('%s', (method) => {
    it('Given no capability header, should answer exactly what the use-case returned', async () => {
      const reply = buildReply()

      await new UserHandler()[method](requestWith({}), reply)

      expect(reply.payload).toEqual(USER)
    })

    it('Given a client declaring astrology, should answer exactly what the use-case returned', async () => {
      const reply = buildReply()

      await new UserHandler()[method](requestWith({ 'x-tides-features': 'astrology' }), reply)

      expect(reply.payload).toEqual(USER)
    })

    it('Given a client that does not declare astrology, should drop the natal chart and report the layer off', async () => {
      const reply = buildReply()

      await new UserHandler()[method](requestWith({ 'x-tides-features': 'dreams' }), reply)

      expect(reply.payload).toEqual({ ...USER, astrologyEnabled: false, natalChart: null })
      expect(JSON.stringify(reply.payload)).not.toContain('Capricorn')
    })
  })

  describe('updateMe body', () => {
    const PATCH_BODY = {
      name: 'Mara',
      astrologyEnabled: false,
      birthDate: null,
      birthTime: null,
      birthPlace: null,
      birthPlaceLat: null,
      birthPlaceLng: null,
    }

    it('Given no capability header, should hand the use-case the body untouched', async () => {
      await new UserHandler().updateMe(requestWith({}, PATCH_BODY), buildReply())

      expect(spies.updateMe.mock.calls[0]![1]).toBe(PATCH_BODY)
    })

    it('Given a client declaring astrology, should hand the use-case the body untouched', async () => {
      await new UserHandler().updateMe(
        requestWith({ 'x-tides-features': 'astrology' }, PATCH_BODY),
        buildReply(),
      )

      expect(spies.updateMe.mock.calls[0]![1]).toBe(PATCH_BODY)
    })

    it('Given a client that does not declare astrology, should drop the layer switch and every birth field but keep the rest', async () => {
      await new UserHandler().updateMe(
        requestWith({ 'x-tides-features': 'dreams' }, PATCH_BODY),
        buildReply(),
      )

      expect(spies.updateMe.mock.calls[0]![1]).toEqual({ name: 'Mara' })
    })
  })

  it('Given an iOS client, should leave the requested data export complete while the profile response is restricted', async () => {
    const request = requestWith({ 'x-tides-features': 'dreams,essays' })
    const profileReply = buildReply()
    const exportReply = buildReply()

    await new UserHandler().getMe(request, profileReply)
    await new UserHandler().exportMe(request, exportReply)

    expect(profileReply.payload).toEqual({ ...USER, astrologyEnabled: false, natalChart: null })
    expect(exportReply.payload).toBe(EXPORT)
    expect(exportReply.payload).toMatchObject({
      user: { birthDate: '1990-01-01', natalChart: NATAL_CHART },
      entries: [{ astroSnapshot: { moonSign: 'Pisces' } }],
    })
  })
})

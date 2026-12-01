import { describe, it, expect, vi, beforeEach } from 'vitest'
import type { FastifyBaseLogger, FastifyReply } from 'fastify'
import { FormatRegistry } from '@sinclair/typebox'
import { parseClientCapabilities } from '../../../core/client-capability/client-capability'

const ISO_DATE_TIME = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(\.\d+)?(Z|[+-]\d{2}:\d{2})$/
FormatRegistry.Set('date-time', (value) => ISO_DATE_TIME.test(value))

const spies = vi.hoisted(() => ({
  compute: vi.fn(),
  patternOne: vi.fn(),
  patternMany: vi.fn(),
  roomSky: vi.fn(),
  moonRecurrence: vi.fn(),
  leaning: vi.fn(),
  current: vi.fn(),
  horoscope: vi.fn(),
  natalStory: vi.fn(),
  glimpse: vi.fn(),
}))

vi.mock('../use-cases/compute-current-insights.use-case', () => ({
  ComputeCurrentInsightsUseCase: class {
    execute = spies.compute
  },
}))
vi.mock('../use-cases/get-pattern-card.use-case', () => ({
  GetPatternCardUseCase: class {
    execute = spies.patternOne
    executeMany = spies.patternMany
  },
}))
vi.mock('../../weather/use-cases/get-room-sky.use-case', () => ({
  GetRoomSkyUseCase: class {
    execute = spies.roomSky
  },
}))
vi.mock('../use-cases/get-moon-recurrence-card.use-case', () => ({
  GetMoonRecurrenceCardUseCase: class {
    execute = spies.moonRecurrence
  },
}))
vi.mock('../use-cases/get-leaning-card.use-case', () => ({
  GetLeaningCardUseCase: class {
    execute = spies.leaning
  },
}))
vi.mock('../use-cases/get-current-insight.use-case', () => ({
  GetCurrentInsightUseCase: class {
    execute = spies.current
  },
}))
vi.mock('../use-cases/dispatch-horoscope.use-case', () => ({
  DispatchHoroscopeUseCase: class {
    execute = spies.horoscope
  },
}))
vi.mock('../use-cases/dispatch-natal-story.use-case', () => ({
  DispatchNatalStoryUseCase: class {
    execute = spies.natalStory
  },
}))
vi.mock('../use-cases/evaluate-glimpse.use-case', () => ({
  EvaluateGlimpseUseCase: class {
    execute = spies.glimpse
  },
}))

import { InsightHandler } from './insight.handler'

const NO_HEADER = {}
const DECLARES_ASTROLOGY = { 'x-tides-features': 'astrology,dreams' }
const OMITS_ASTROLOGY = { 'x-tides-features': 'dreams,essays,appleHealth' }

const requestWith = (headers: Record<string, string>, query: Record<string, unknown> = {}) =>
  ({
    user: { id: 'user-1' },
    query,
    body: {},
    log: { error: vi.fn() } as unknown as FastifyBaseLogger,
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

const lastArgumentOf = (spy: ReturnType<typeof vi.fn>): unknown => {
  const call = spy.mock.calls[0] as unknown[]
  return call[call.length - 1]
}

describe('[InsightHandler] astrology capability', () => {
  beforeEach(() => {
    for (const spy of Object.values(spies)) spy.mockReset()
    spies.compute.mockResolvedValue({ items: [], active: [] })
    spies.patternOne.mockResolvedValue(null)
    spies.patternMany.mockResolvedValue([])
    spies.roomSky.mockResolvedValue(null)
    spies.moonRecurrence.mockResolvedValue(null)
    spies.leaning.mockResolvedValue(null)
    spies.current.mockResolvedValue(null)
    spies.horoscope.mockResolvedValue(null)
    spies.natalStory.mockResolvedValue(null)
    spies.glimpse.mockResolvedValue({ surface: 'horoscope', eligible: false, items: [] })
  })

  describe.each([
    ['no header', NO_HEADER, true],
    ['a header declaring astrology', DECLARES_ASTROLOGY, true],
    ['a header omitting astrology', OMITS_ASTROLOGY, false],
  ] as const)('Given %s', (_label, headers, expected) => {
    it(`getActive should compute and read patterns with astrologyCapable=${expected}`, async () => {
      await new InsightHandler().getActive(requestWith(headers), buildReply())

      expect(lastArgumentOf(spies.compute)).toBe(expected)
      expect(lastArgumentOf(spies.patternOne)).toBe(expected)
    })

    it(`getActive with pattern cards should read them with astrologyCapable=${expected}`, async () => {
      await new InsightHandler().getActive(
        requestWith(headers, { withPatternCards: true }),
        buildReply(),
      )

      expect(lastArgumentOf(spies.patternMany)).toBe(expected)
    })

    it(`getCurrent should read with astrologyCapable=${expected}`, async () => {
      await new InsightHandler().getCurrent(requestWith(headers), buildReply())

      expect(lastArgumentOf(spies.current)).toBe(expected)
    })

    it(`postHoroscope should dispatch with astrologyCapable=${expected}`, async () => {
      await new InsightHandler().postHoroscope(requestWith(headers), buildReply())

      expect(lastArgumentOf(spies.horoscope)).toBe(expected)
    })

    it(`getNatalStory should dispatch with astrologyCapable=${expected}`, async () => {
      await new InsightHandler().getNatalStory(requestWith(headers), buildReply())

      expect(lastArgumentOf(spies.natalStory)).toBe(expected)
    })

    it(`getGlimpse should evaluate with astrologyCapable=${expected}`, async () => {
      await new InsightHandler().getGlimpse(
        requestWith(headers, { surface: 'horoscope' }),
        buildReply(),
      )

      expect(lastArgumentOf(spies.glimpse)).toBe(expected)
    })
  })
})

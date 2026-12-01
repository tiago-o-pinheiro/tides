import { describe, it, expect, vi, beforeEach } from 'vitest'
import type { FastifyReply, FastifyBaseLogger } from 'fastify'
import { StatusCodes } from 'http-status-codes'
import { FormatRegistry } from '@sinclair/typebox'

const ISO_DATE_TIME = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(\.\d+)?(Z|[+-]\d{2}:\d{2})$/
FormatRegistry.Set('date-time', (value) => ISO_DATE_TIME.test(value))

const computeExecuteMock = vi.fn()
const patternCardExecuteMock = vi.fn()
const patternCardsExecuteMock = vi.fn()
const roomSkyExecuteMock = vi.fn()
const moonRecurrenceExecuteMock = vi.fn()
const leaningCardExecuteMock = vi.fn()

vi.mock('../use-cases/compute-current-insights.use-case', () => ({
  ComputeCurrentInsightsUseCase: class {
    execute = computeExecuteMock
  },
}))

vi.mock('../use-cases/get-pattern-card.use-case', () => ({
  GetPatternCardUseCase: class {
    execute = patternCardExecuteMock
    executeMany = patternCardsExecuteMock
  },
}))

vi.mock('../../weather/use-cases/get-room-sky.use-case', () => ({
  GetRoomSkyUseCase: class {
    execute = roomSkyExecuteMock
  },
}))

vi.mock('../use-cases/get-moon-recurrence-card.use-case', () => ({
  GetMoonRecurrenceCardUseCase: class {
    execute = moonRecurrenceExecuteMock
  },
}))

vi.mock('../use-cases/get-leaning-card.use-case', () => ({
  GetLeaningCardUseCase: class {
    execute = leaningCardExecuteMock
  },
}))

import { InsightHandler } from './insight.handler'

type GetActiveRequest = Parameters<InsightHandler['getActive']>[0]

const buildRequest = (locale?: string, withRoomSky?: boolean, withPatternCards?: boolean): GetActiveRequest =>
  ({
    user: { id: 'user-1' },
    query: { locale, withRoomSky, withPatternCards },
    log: { error: vi.fn() } as unknown as FastifyBaseLogger,
  }) as unknown as GetActiveRequest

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

const DAILY_ROW = {
  id: 'row-1',
  userId: 'user-1',
  moodEntryId: null,
  cadence: 'daily' as const,
  source: 'canned' as const,
  locale: 'en',
  title: '',
  body: 'A steady day.',
  createdAt: new Date('2026-07-12T00:00:00.000Z'),
}

const DAILY_ITEM = { ...DAILY_ROW, createdAt: DAILY_ROW.createdAt.toISOString() }

describe('[InsightHandler] getActive', () => {
  beforeEach(() => {
    computeExecuteMock.mockReset().mockResolvedValue({ items: [DAILY_ROW], active: [] })
    patternCardExecuteMock.mockReset()
    patternCardsExecuteMock.mockReset()
    roomSkyExecuteMock.mockReset().mockResolvedValue(null)
    moonRecurrenceExecuteMock.mockReset().mockResolvedValue(null)
    leaningCardExecuteMock.mockReset().mockResolvedValue(null)
  })

  it('Given a healthy pattern card, should append it after the daily items', async () => {
    const patternCard = { ...DAILY_ITEM, id: 'pattern-1', cadence: 'pattern' as const }
    patternCardExecuteMock.mockResolvedValue(patternCard)
    const reply = buildReply()

    await new InsightHandler().getActive(buildRequest('en'), reply)

    expect(reply.statusCode).toBe(StatusCodes.OK)
    expect(reply.payload).toEqual([DAILY_ITEM, patternCard])
  })

  it('Given a new client opted into pattern cards, should append all confirmed cards in order', async () => {
    const cards = [1, 2].map((index) => ({ ...DAILY_ITEM, id: `pattern-${index}`, cadence: 'pattern' as const }))
    patternCardsExecuteMock.mockResolvedValue(cards)
    const reply = buildReply()

    await new InsightHandler().getActive(buildRequest('en', true, true), reply)

    expect((reply.payload as { items: unknown[] }).items).toEqual([DAILY_ITEM, ...cards])
    expect(patternCardExecuteMock).not.toHaveBeenCalled()
  })

  it('Given no due pattern card, should return only the daily items', async () => {
    patternCardExecuteMock.mockResolvedValue(null)
    const reply = buildReply()

    await new InsightHandler().getActive(buildRequest('en'), reply)

    expect(reply.statusCode).toBe(StatusCodes.OK)
    expect(reply.payload).toEqual([DAILY_ITEM])
  })

  it('Given the pattern card use-case throws (malformed persisted contextJson), should serve the daily items without a card instead of 500ing the endpoint', async () => {
    patternCardExecuteMock.mockRejectedValue(
      new Error('The encoded value does not match the expected schema'),
    )
    const reply = buildReply()

    await new InsightHandler().getActive(buildRequest('en'), reply)

    expect(reply.statusCode).toBe(StatusCodes.OK)
    expect(reply.payload).toEqual([DAILY_ITEM])
  })

  it('Given a client that does not ask for the room sky, should send the bare array and never compute one', async () => {
    patternCardExecuteMock.mockResolvedValue(null)
    const reply = buildReply()

    await new InsightHandler().getActive(buildRequest('en'), reply)

    expect(reply.payload).toEqual([DAILY_ITEM])
    expect(roomSkyExecuteMock).not.toHaveBeenCalled()
  })

  it('Given a client that asks for the room sky, should send the envelope on the same round trip', async () => {
    patternCardExecuteMock.mockResolvedValue(null)
    roomSkyExecuteMock.mockResolvedValue({
      condition: 'clear',
      share: 'most',
      computedAt: '2026-08-26T21:00:00.000Z',
    })
    const reply = buildReply()

    await new InsightHandler().getActive(buildRequest('en', true), reply)

    expect(reply.statusCode).toBe(StatusCodes.OK)
    expect(reply.payload).toEqual({
      items: [DAILY_ITEM],
      roomSky: { condition: 'clear', share: 'most', computedAt: '2026-08-26T21:00:00.000Z' },
      moonRecurrence: null,
      leaning: null,
    })
  })

  it('Given no room sky above the floors, should send the envelope with an explicit null', async () => {
    patternCardExecuteMock.mockResolvedValue(null)
    const reply = buildReply()

    await new InsightHandler().getActive(buildRequest('en', true), reply)

    expect(reply.payload).toEqual({
      items: [DAILY_ITEM],
      roomSky: null,
      moonRecurrence: null,
      leaning: null,
    })
  })

  it('Given the room sky use-case throws, should serve the insights with a null room rather than 500 the page', async () => {
    patternCardExecuteMock.mockResolvedValue(null)
    roomSkyExecuteMock.mockRejectedValue(new Error('upstream weather unavailable'))
    const reply = buildReply()

    await new InsightHandler().getActive(buildRequest('en', true), reply)

    expect(reply.statusCode).toBe(StatusCodes.OK)
    expect(reply.payload).toEqual({
      items: [DAILY_ITEM],
      roomSky: null,
      moonRecurrence: null,
      leaning: null,
    })
  })

  it('Given a client that does not ask for the room sky, should never derive the moon card either — the bare array is the shipped contract and carries no new slot', async () => {
    patternCardExecuteMock.mockResolvedValue(null)
    const reply = buildReply()

    await new InsightHandler().getActive(buildRequest('en'), reply)

    expect(reply.payload).toEqual([DAILY_ITEM])
    expect(moonRecurrenceExecuteMock).not.toHaveBeenCalled()
  })

  it('Given a station-entry day, should carry the moon card in its own slot rather than among the items', async () => {
    patternCardExecuteMock.mockResolvedValue(null)
    const moonCard = { ...DAILY_ITEM, id: 'moon-1', cadence: 'moon-recurrence' as const }
    moonRecurrenceExecuteMock.mockResolvedValue(moonCard)
    const reply = buildReply()

    await new InsightHandler().getActive(buildRequest('en', true), reply)

    expect(reply.payload).toEqual({
      items: [DAILY_ITEM],
      roomSky: null,
      moonRecurrence: moonCard,
      leaning: null,
    })
  })
})

describe('[InsightHandler] getActive — the leaning rides its own slot, never the array', () => {
  const LEANING_CARD = {
    ...DAILY_ITEM,
    id: 'leaning-1',
    cadence: 'leaning' as const,
    body: 'So far, something in you has stirred more on the warmer days. It may not hold.',
    contextJson: { templateId: 'leaning-warmth', direction: 'higher' as const },
  }

  const isLeaning = (row: unknown): boolean => {
    const ctx = (row as { contextJson?: { templateId?: unknown } }).contextJson
    return typeof ctx?.templateId === 'string' && ctx.templateId.startsWith('leaning-')
  }

  beforeEach(() => {
    computeExecuteMock.mockReset().mockResolvedValue({ items: [DAILY_ROW], active: [] })
    patternCardExecuteMock.mockReset().mockResolvedValue(null)
    roomSkyExecuteMock.mockReset().mockResolvedValue(null)
    moonRecurrenceExecuteMock.mockReset().mockResolvedValue(null)
    leaningCardExecuteMock.mockReset().mockResolvedValue(LEANING_CARD)
  })

  /**
   * The assertion that stops a later "tidy-up" from folding the leaning back
   * into the array. A shipped client's new-insight trigger fires on any unseen
   * id in `items` with no template filter, so a leaning there would push a
   * notification every week on builds we cannot patch.
   */
  it('Given a leaning is due, should never place it among the items — for any tier or locale', async () => {
    for (const locale of ['en', 'es',  'pt-br']) {
      for (const requiredTier of ['core', 'premium', 'astro']) {
        leaningCardExecuteMock.mockResolvedValue({
          ...LEANING_CARD,
          locale,
          contextJson: { ...LEANING_CARD.contextJson, requiredTier },
        })
        const reply = buildReply()

        await new InsightHandler().getActive(buildRequest(locale, true), reply)

        const payload = reply.payload as { items: unknown[]; leaning: unknown }
        expect(payload.items.some(isLeaning), `${locale}/${requiredTier}`).toBe(false)
        expect(payload.leaning).not.toBeNull()
      }
    }
  })

  it('Given a leaning is due, should carry it in its own slot beside the room and the moon', async () => {
    const reply = buildReply()

    await new InsightHandler().getActive(buildRequest('en', true), reply)

    expect(reply.payload).toEqual({
      items: [DAILY_ITEM],
      roomSky: null,
      moonRecurrence: null,
      leaning: LEANING_CARD,
    })
  })

  it('Given a client on the bare-array contract, should neither send nor even derive a leaning', async () => {
    const reply = buildReply()

    await new InsightHandler().getActive(buildRequest('en'), reply)

    expect(reply.payload).toEqual([DAILY_ITEM])
    expect(leaningCardExecuteMock).not.toHaveBeenCalled()
  })

  it('Given a pattern card and a leaning on the same response, should keep the pattern in the items and the leaning out of them', async () => {
    const patternCard = { ...DAILY_ITEM, id: 'pattern-1', cadence: 'pattern' as const }
    patternCardExecuteMock.mockResolvedValue(patternCard)
    const reply = buildReply()

    await new InsightHandler().getActive(buildRequest('en', true), reply)

    const payload = reply.payload as { items: unknown[]; leaning: unknown }
    expect(payload.items).toEqual([DAILY_ITEM, patternCard])
    expect(payload.leaning).toEqual(LEANING_CARD)
  })

  it('Given the leaning use-case throws, should serve the page with a null slot rather than 500 it', async () => {
    leaningCardExecuteMock.mockRejectedValue(new Error('malformed persisted contextJson'))
    const reply = buildReply()

    await new InsightHandler().getActive(buildRequest('en', true), reply)

    expect(reply.statusCode).toBe(StatusCodes.OK)
    expect((reply.payload as { leaning: unknown }).leaning).toBeNull()
  })
})

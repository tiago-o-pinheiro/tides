import { describe, it, expect, vi, beforeEach } from 'vitest'
import { FormatRegistry } from '@sinclair/typebox'
import type { InsightItem as PrismaInsightItem } from '@prisma/client'
import { RateLimitedError } from '../../../services/ai/errors'
import type { NatalStorySummary } from '../../../services/ai/build-natal-prompt'

const ISO_DATE_TIME = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(\.\d+)?(Z|[+-]\d{2}:\d{2})$/
FormatRegistry.Set('date-time', (value) => ISO_DATE_TIME.test(value))

const getUniqueMock = vi.fn()
const getOneMock = vi.fn()
const createMock = vi.fn()
const updateMock = vi.fn()
const getNatalStoryMock = vi.fn()
const buildNatalSummaryMock = vi.fn()

vi.mock('../../auth/repositories/user.repository', () => ({
  UserRepository: class {
    getUnique = getUniqueMock
  },
}))

vi.mock('../repositories/insight-item.repository', () => ({
  InsightItemRepository: class {
    getOne = getOneMock
    create = createMock
    update = updateMock
  },
}))

vi.mock('../../../services/ai/get-natal-story', () => ({
  getNatalStory: getNatalStoryMock,
}))

vi.mock('../../../services/ai/build-natal-prompt', () => ({
  buildNatalSummary: buildNatalSummaryMock,
}))

const { DispatchNatalStoryUseCase } = await import('./dispatch-natal-story.use-case')

const summary: NatalStorySummary = {
  tier: 'full',
  sun: { sign: 'Cancer' },
  moon: { sign: 'Capricorn' },
  rising: { sign: 'Libra' },
  dominantElement: 'water',
  dominantModality: 'cardinal',
  aspects: [{ a: 'sun', b: 'moon', aspectType: 'opposition', orb: 0.2 }],
}

const premiumUser = (overrides: Record<string, unknown> = {}): Record<string, unknown> => ({
  language: 'es',
  isPremium: true,
  natalChart: null,
  astrologyEnabled: true,
  birthDate: new Date('1990-01-01T00:00:00.000Z'),
  birthTime: '12:00',
  birthPlace: 'Barcelona, Spain',
  birthPlaceLat: 41.38,
  birthPlaceLng: 2.17,
  ...overrides,
})

const rowFromCreate = (data: Record<string, unknown>): PrismaInsightItem => ({
  id: 'natal-1',
  userId: 'user-1',
  moodEntryId: null,
  cadence: (data['cadence'] as string) ?? 'natal-story',
  source: (data['source'] as string) ?? 'ai',
  locale: (data['locale'] as string) ?? 'es',
  title: (data['title'] as string) ?? 'T',
  body: (data['body'] as string) ?? 'B',
  contextJson: (data['contextJson'] as PrismaInsightItem['contextJson']) ?? null,
  readingJson: null,
  weeklyWindowKey: (data['weeklyWindowKey'] as string | null) ?? null,
  civilDayKey: null,
  templateId: null,
  createdAt: new Date('2026-07-05T05:00:00.000Z'),
})

describe('[DispatchNatalStoryUseCase]', () => {
  beforeEach(() => {
    getUniqueMock.mockReset()
    getOneMock.mockReset()
    createMock.mockReset()
    updateMock.mockReset()
    getNatalStoryMock.mockReset()
    buildNatalSummaryMock.mockReset()
    createMock.mockImplementation(async ({ data }) => rowFromCreate(data))
    updateMock.mockImplementation(async ({ where, data }) => ({
      ...rowFromCreate(data),
      id: (where as { id: string }).id,
      weeklyWindowKey: 'natal|es',
    }))
    getNatalStoryMock.mockResolvedValue({ title: 'Historia', body: 'Cuerpo' })
    buildNatalSummaryMock.mockReturnValue(summary)
  })

  it('Given a non-premium user, should return null and never spend an OpenAI call or persist', async () => {
    getUniqueMock.mockResolvedValue(premiumUser({ isPremium: false }))

    const result = await new DispatchNatalStoryUseCase().execute('user-1')

    expect(result).toBeNull()
    expect(getNatalStoryMock).not.toHaveBeenCalled()
    expect(createMock).not.toHaveBeenCalled()
  })

  it('Given a premium user with the astrology layer off, should return null and never spend an OpenAI call or persist', async () => {
    getUniqueMock.mockResolvedValue(premiumUser({ astrologyEnabled: false }))

    const result = await new DispatchNatalStoryUseCase().execute('user-1')

    expect(result).toBeNull()
    expect(getNatalStoryMock).not.toHaveBeenCalled()
    expect(createMock).not.toHaveBeenCalled()
  })

  it('Given an existing natal story, should return it idempotently without regenerating', async () => {
    getUniqueMock.mockResolvedValue(premiumUser())
    getOneMock.mockResolvedValue(
      rowFromCreate({ cadence: 'natal-story', source: 'ai', locale: 'es', contextJson: summary }),
    )

    const result = await new DispatchNatalStoryUseCase().execute('user-1')

    expect(result?.cadence).toBe('natal-story')
    expect(getNatalStoryMock).not.toHaveBeenCalled()
    expect(createMock).not.toHaveBeenCalled()
  })

  it('Given a historical lower-tier natal story, should replace it with a full story', async () => {
    getUniqueMock.mockResolvedValue(premiumUser())
    getOneMock.mockResolvedValue(
      rowFromCreate({
        cadence: 'natal-story',
        source: 'ai',
        locale: 'es',
        contextJson: { ...summary, tier: 'half' },
      }),
    )

    const result = await new DispatchNatalStoryUseCase().execute('user-1')

    expect(getNatalStoryMock).toHaveBeenCalledTimes(1)
    expect(updateMock).toHaveBeenCalledWith(
      expect.objectContaining({
        where: { id: 'natal-1' },
        data: expect.objectContaining({ contextJson: summary }),
      }),
    )
    expect(createMock).not.toHaveBeenCalled()
    expect(result?.contextJson).toMatchObject({ natalSummary: { tier: 'full' } })
  })

  it('Given a premium user with no story yet, should generate and persist an ai-sourced natal story', async () => {
    getUniqueMock.mockResolvedValue(premiumUser())
    getOneMock.mockResolvedValue(null)

    const result = await new DispatchNatalStoryUseCase().execute('user-1')

    expect(getNatalStoryMock).toHaveBeenCalledTimes(1)
    expect(getNatalStoryMock.mock.calls[0]?.[0]).toMatchObject({ summary, locale: 'es' })
    expect(createMock).toHaveBeenCalledTimes(1)
    expect(createMock.mock.calls[0]?.[0].data).toMatchObject({
      cadence: 'natal-story',
      source: 'ai',
      weeklyWindowKey: 'natal|es',
    })
    expect(result?.cadence).toBe('natal-story')
    expect(result?.source).toBe('ai')
  })

  it('Given an ES story exists, an EN request should not be satisfied by it and should generate a native EN story', async () => {
    getUniqueMock.mockResolvedValue(premiumUser())
    getOneMock.mockResolvedValue(null)

    await new DispatchNatalStoryUseCase().execute('user-1', 'en')

    const lookupKey = getOneMock.mock.calls[0]?.[0]?.where?.weeklyWindowKey
    expect(lookupKey).toBe('natal|en')
    expect(getNatalStoryMock.mock.calls[0]?.[0]).toMatchObject({ locale: 'en' })
    expect(createMock.mock.calls[0]?.[0].data).toMatchObject({ weeklyWindowKey: 'natal|en' })
  })

  it('Given the provider yields no usable story (null), should NOT persist and return null (canned lines shown)', async () => {
    getUniqueMock.mockResolvedValue(premiumUser())
    getOneMock.mockResolvedValue(null)
    getNatalStoryMock.mockResolvedValue(null)

    const result = await new DispatchNatalStoryUseCase().execute('user-1')

    expect(result).toBeNull()
    expect(createMock).not.toHaveBeenCalled()
  })

  it('Given the provider is rate limited, should return null without persisting', async () => {
    getUniqueMock.mockResolvedValue(premiumUser())
    getOneMock.mockResolvedValue(null)
    getNatalStoryMock.mockRejectedValue(new RateLimitedError())

    const result = await new DispatchNatalStoryUseCase().execute('user-1')

    expect(result).toBeNull()
    expect(createMock).not.toHaveBeenCalled()
  })

  it('Given a premium user with a half-tier chart (no birth time), should return null before any OpenAI call', async () => {
    getUniqueMock.mockResolvedValue(premiumUser())
    getOneMock.mockResolvedValue(null)
    buildNatalSummaryMock.mockReturnValue({ ...summary, tier: 'half', rising: null })

    const result = await new DispatchNatalStoryUseCase().execute('user-1')

    expect(result).toBeNull()
    expect(getNatalStoryMock).not.toHaveBeenCalled()
    expect(createMock).not.toHaveBeenCalled()
  })

  it('Given a premium user with a minimal-tier chart, should return null before any OpenAI call', async () => {
    getUniqueMock.mockResolvedValue(premiumUser())
    getOneMock.mockResolvedValue(null)
    buildNatalSummaryMock.mockReturnValue({ ...summary, tier: 'minimal', rising: null })

    const result = await new DispatchNatalStoryUseCase().execute('user-1')

    expect(result).toBeNull()
    expect(getNatalStoryMock).not.toHaveBeenCalled()
    expect(createMock).not.toHaveBeenCalled()
  })

  it('Given a premium user whose chart is not readable, should return null before any OpenAI call', async () => {
    getUniqueMock.mockResolvedValue(premiumUser())
    getOneMock.mockResolvedValue(null)
    buildNatalSummaryMock.mockReturnValue(null)

    const result = await new DispatchNatalStoryUseCase().execute('user-1')

    expect(result).toBeNull()
    expect(getNatalStoryMock).not.toHaveBeenCalled()
    expect(createMock).not.toHaveBeenCalled()
  })

  it('Given an existing natal story but a client that does not declare astrology, should return null without reading it', async () => {
    getUniqueMock.mockResolvedValue(premiumUser())
    getOneMock.mockResolvedValue(
      rowFromCreate({ cadence: 'natal-story', source: 'ai', locale: 'es', contextJson: summary }),
    )

    const result = await new DispatchNatalStoryUseCase().execute('user-1', 'es', undefined, false)

    expect(result).toBeNull()
    expect(getUniqueMock).not.toHaveBeenCalled()
    expect(getOneMock).not.toHaveBeenCalled()
    expect(getNatalStoryMock).not.toHaveBeenCalled()
  })

  it('Given the same stored story and a client that declares astrology, should return it exactly as before', async () => {
    getUniqueMock.mockResolvedValue(premiumUser())
    getOneMock.mockResolvedValue(
      rowFromCreate({ cadence: 'natal-story', source: 'ai', locale: 'es', contextJson: summary }),
    )

    const withoutArgument = await new DispatchNatalStoryUseCase().execute('user-1')
    const declaring = await new DispatchNatalStoryUseCase().execute('user-1', undefined, undefined, true)

    expect(declaring).toEqual(withoutArgument)
    expect(declaring?.cadence).toBe('natal-story')
  })
})

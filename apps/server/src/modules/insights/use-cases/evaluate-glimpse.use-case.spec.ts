import { describe, it, expect, vi, beforeEach } from 'vitest'
import { FormatRegistry } from '@sinclair/typebox'
import type { InsightItem as PrismaInsightItem } from '@prisma/client'

const ISO_DATE_TIME = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(\.\d+)?(Z|[+-]\d{2}:\d{2})$/
FormatRegistry.Set('date-time', (value) => ISO_DATE_TIME.test(value))

const getUniqueMock = vi.fn()
const glimpseGetOneMock = vi.fn()
const glimpseCreateMock = vi.fn<(args: unknown) => Promise<unknown>>(async () => ({}))
const computeTransientMock = vi.fn()
const glimpseEnabledMock = vi.fn(() => true)

vi.mock('../../auth/repositories/user.repository', () => ({
  UserRepository: class {
    getUnique = getUniqueMock
  },
}))

vi.mock('../repositories/glimpse-event.repository', () => ({
  GlimpseEventRepository: class {
    getOne = glimpseGetOneMock
    create = glimpseCreateMock
  },
}))

vi.mock('./compute-current-insights.use-case', async () => {
  const actual = await vi.importActual<
    typeof import('./compute-current-insights.use-case')
  >('./compute-current-insights.use-case')
  return {
    ...actual,
    ComputeCurrentInsightsUseCase: class {
      computeTransient = computeTransientMock
    },
  }
})

vi.mock('../../../services/tides-plus/config', async () => {
  const actual = await vi.importActual<
    typeof import('../../../services/tides-plus/config')
  >('../../../services/tides-plus/config')
  return {
    ...actual,
    tidesPlusConfig: { ...actual.tidesPlusConfig, glimpseEnabled: glimpseEnabledMock },
  }
})

const { EvaluateGlimpseUseCase } = await import('./evaluate-glimpse.use-case')

const fullItem = (
  overrides: Partial<PrismaInsightItem> = {},
): PrismaInsightItem => ({
  id: 'glimpse:full:transit-aspect-to-natal:0',
  userId: 'user-1',
  moodEntryId: null,
  cadence: 'daily',
  source: 'canned',
  locale: 'es',
  title: 'Title',
  body: 'Body',
  contextJson: {
    templateId: 'transit-aspect-to-natal',
    natalTarget: { kind: 'planet', key: 'moon' },
  },
  readingJson: null,
  weeklyWindowKey: null,
  civilDayKey: '2026-07-05',
  templateId: 'transit-aspect-to-natal',
  createdAt: new Date('2026-07-05T05:48:00.000Z'),
  ...overrides,
})

const activeWithNatalDepth = [
  {
    templateId: 'transit-aspect-to-natal',
    eventKey: 'transit-aspect-to-natal',
    phase: null,
    priority: 5,
    copy: { title: 'Title', body: 'Body' },
    contextJson: { natalTarget: { kind: 'planet', key: 'moon' } },
  },
]

const activeWithoutNatalDepth = [
  {
    templateId: 'seasonal-sun-sign',
    eventKey: 'seasonal-sun-sign',
    phase: null,
    priority: 3,
    copy: { title: 'Title', body: 'Body' },
    contextJson: { sign: 'Cancer' },
  },
]

const completeAstrologyUser = (overrides: Record<string, unknown> = {}) => ({
  isPremium: false,
  astrologyEnabled: true,
  birthDate: new Date('1990-01-01T00:00:00.000Z'),
  birthTime: '12:00',
  birthPlace: 'Barcelona, Spain',
  birthPlaceLat: 41.38,
  birthPlaceLng: 2.17,
  ...overrides,
})

describe('[EvaluateGlimpseUseCase]', () => {
  beforeEach(() => {
    getUniqueMock.mockReset()
    glimpseGetOneMock.mockReset()
    glimpseCreateMock.mockReset().mockResolvedValue({})
    computeTransientMock.mockReset()
    glimpseEnabledMock.mockReturnValue(true)
  })

  it('Given the flag is OFF, should return ineligible without touching the DB or compute', async () => {
    glimpseEnabledMock.mockReturnValue(false)

    const result = await new EvaluateGlimpseUseCase().execute(
      'user-1',
      'horoscope',
      'es',
    )

    expect(result).toEqual({ surface: 'horoscope', eligible: false, items: [] })
    expect(getUniqueMock).not.toHaveBeenCalled()
    expect(computeTransientMock).not.toHaveBeenCalled()
  })

  it('Given a premium user, should return ineligible (nothing to be invited to)', async () => {
    getUniqueMock.mockResolvedValue({ isPremium: true })

    const result = await new EvaluateGlimpseUseCase().execute(
      'user-1',
      'horoscope',
      'es',
    )

    expect(result.eligible).toBe(false)
    expect(computeTransientMock).not.toHaveBeenCalled()
  })

  it('Given a glimpse for this surface within the cooldown window, should suppress a second one', async () => {
    getUniqueMock.mockResolvedValue(completeAstrologyUser())
    glimpseGetOneMock.mockResolvedValue({
      id: 'g1',
      surface: 'horoscope',
      shownAt: new Date(),
    })

    const result = await new EvaluateGlimpseUseCase().execute(
      'user-1',
      'horoscope',
      'es',
    )

    expect(result.eligible).toBe(false)
    expect(computeTransientMock).not.toHaveBeenCalled()
  })

  it('Given a flag ON, free user, no recent glimpse, and a notable natal moment, should return the full-tier content', async () => {
    getUniqueMock.mockResolvedValue(completeAstrologyUser())
    glimpseGetOneMock.mockResolvedValue(null)
    computeTransientMock.mockResolvedValue({
      items: [
        {
          id: fullItem().id,
          userId: 'user-1',
          moodEntryId: null,
          cadence: 'daily',
          source: 'canned',
          locale: 'es',
          title: 'Title',
          body: 'Body',
          contextJson: {
            templateId: 'transit-aspect-to-natal',
            natalTarget: { kind: 'planet', key: 'moon' },
          },
          createdAt: '2026-07-05T05:48:00.000Z',
        },
      ],
      active: activeWithNatalDepth,
    })

    const result = await new EvaluateGlimpseUseCase().execute(
      'user-1',
      'horoscope',
      'es',
    )

    expect(computeTransientMock).toHaveBeenCalledWith('user-1', 'es', 'full')
    expect(result.eligible).toBe(true)
    expect(result.items).toHaveLength(1)
  })

  it('Given an eligible evaluation, should record the glimpse event server-side so repeated polling cannot re-fetch full-tier content', async () => {
    getUniqueMock.mockResolvedValue(completeAstrologyUser())
    glimpseGetOneMock.mockResolvedValue(null)
    computeTransientMock.mockResolvedValue({
      items: [],
      active: activeWithNatalDepth,
    })

    await new EvaluateGlimpseUseCase().execute('user-1', 'horoscope', 'es')

    expect(glimpseCreateMock).toHaveBeenCalledTimes(1)
    const createArgs = glimpseCreateMock.mock.calls[0]?.[0] as unknown as {
      data: { surface: string; user: { connect: { id: string } } }
    }
    expect(createArgs.data.surface).toBe('horoscope')
    expect(createArgs.data.user.connect.id).toBe('user-1')
  })

  it('Given an ineligible evaluation (no natal depth), should not record a glimpse event (no cooldown burned on unserved content)', async () => {
    getUniqueMock.mockResolvedValue(completeAstrologyUser())
    glimpseGetOneMock.mockResolvedValue(null)
    computeTransientMock.mockResolvedValue({
      items: [],
      active: activeWithoutNatalDepth,
    })

    await new EvaluateGlimpseUseCase().execute('user-1', 'horoscope', 'es')

    expect(glimpseCreateMock).not.toHaveBeenCalled()
  })

  it('Given a suppressed evaluation (cooldown, premium, or flag off), should never record a glimpse event', async () => {
    glimpseEnabledMock.mockReturnValue(false)
    await new EvaluateGlimpseUseCase().execute('user-1', 'horoscope', 'es')

    glimpseEnabledMock.mockReturnValue(true)
    getUniqueMock.mockResolvedValue({ isPremium: true })
    await new EvaluateGlimpseUseCase().execute('user-1', 'horoscope', 'es')

    getUniqueMock.mockResolvedValue(completeAstrologyUser())
    glimpseGetOneMock.mockResolvedValue({
      id: 'g1',
      surface: 'horoscope',
      shownAt: new Date(),
    })
    await new EvaluateGlimpseUseCase().execute('user-1', 'horoscope', 'es')

    expect(glimpseCreateMock).not.toHaveBeenCalled()
  })

  it('Given no natal depth in the full-tier compute, should not offer a glimpse (no notable moment)', async () => {
    getUniqueMock.mockResolvedValue(completeAstrologyUser())
    glimpseGetOneMock.mockResolvedValue(null)
    computeTransientMock.mockResolvedValue({
      items: [],
      active: activeWithoutNatalDepth,
    })

    const result = await new EvaluateGlimpseUseCase().execute(
      'user-1',
      'horoscope',
      'es',
    )

    expect(result.eligible).toBe(false)
  })

  it('Given isPremium false and an active trial, should return ineligible (a trialing user is effectively premium)', async () => {
    getUniqueMock.mockResolvedValue({
      isPremium: false,
      trialEndsAt: new Date(Date.now() + 24 * 60 * 60 * 1000),
    })

    const result = await new EvaluateGlimpseUseCase().execute('user-1', 'horoscope', 'es')

    expect(result.eligible).toBe(false)
    expect(computeTransientMock).not.toHaveBeenCalled()
  })

  it('Given a non-horoscope surface, should return ineligible (content path not yet wired)', async () => {
    getUniqueMock.mockResolvedValue(completeAstrologyUser())
    glimpseGetOneMock.mockResolvedValue(null)

    const weekly = await new EvaluateGlimpseUseCase().execute(
      'user-1',
      'weekly',
      'es',
    )
    const natal = await new EvaluateGlimpseUseCase().execute('user-1', 'natal', 'es')

    expect(weekly.eligible).toBe(false)
    expect(natal.eligible).toBe(false)
    expect(computeTransientMock).not.toHaveBeenCalled()
  })

  it('Given a free user with the astrology layer off, should return ineligible for the horoscope surface without computing', async () => {
    getUniqueMock.mockResolvedValue({ isPremium: false, astrologyEnabled: false })
    glimpseGetOneMock.mockResolvedValue(null)

    const result = await new EvaluateGlimpseUseCase().execute('user-1', 'horoscope', 'es')

    expect(result.eligible).toBe(false)
    expect(computeTransientMock).not.toHaveBeenCalled()
  })

  it('Given a client that does not declare astrology, should return ineligible for the horoscope surface without reading the user or computing', async () => {
    getUniqueMock.mockResolvedValue(completeAstrologyUser())
    glimpseGetOneMock.mockResolvedValue(null)
    computeTransientMock.mockResolvedValue({
      items: [{ ...fullItem(), createdAt: '2026-07-05T05:48:00.000Z' }],
      active: activeWithNatalDepth,
    })

    const result = await new EvaluateGlimpseUseCase().execute('user-1', 'horoscope', 'es', false)

    expect(result).toEqual({ surface: 'horoscope', eligible: false, items: [] })
    expect(getUniqueMock).not.toHaveBeenCalled()
    expect(computeTransientMock).not.toHaveBeenCalled()
    expect(glimpseCreateMock).not.toHaveBeenCalled()
  })

  it('Given a client that declares astrology, should serve the same glimpse as a client that sends no header', async () => {
    getUniqueMock.mockResolvedValue(completeAstrologyUser())
    glimpseGetOneMock.mockResolvedValue(null)
    computeTransientMock.mockResolvedValue({
      items: [{ ...fullItem(), createdAt: '2026-07-05T05:48:00.000Z' }],
      active: activeWithNatalDepth,
    })

    const noHeader = await new EvaluateGlimpseUseCase().execute('user-1', 'horoscope', 'es')
    const declaring = await new EvaluateGlimpseUseCase().execute('user-1', 'horoscope', 'es', true)

    expect(declaring).toEqual(noHeader)
    expect(declaring.eligible).toBe(true)
  })
})

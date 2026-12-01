import { describe, it, expect, vi, beforeEach } from 'vitest'
import { FormatRegistry } from '@sinclair/typebox'
import type { InsightItem as PrismaInsightItem } from '@prisma/client'

const ISO_DATE_TIME = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(\.\d+)?(Z|[+-]\d{2}:\d{2})$/
FormatRegistry.Set('date-time', (value) => ISO_DATE_TIME.test(value))

const getUniqueMock = vi.fn()
const getOneMock = vi.fn()
const computeExecuteMock = vi.fn(async () => ({ items: [], active: [] }))

vi.mock('../../auth/repositories/user.repository', () => ({
  UserRepository: class {
    getUnique = getUniqueMock
  },
}))

vi.mock('../repositories/insight-item.repository', () => ({
  InsightItemRepository: class {
    getOne = getOneMock
  },
}))

vi.mock('./compute-current-insights.use-case', async () => {
  const actual = await vi.importActual<
    typeof import('./compute-current-insights.use-case')
  >('./compute-current-insights.use-case')
  return {
    ...actual,
    ComputeCurrentInsightsUseCase: class {
      execute = computeExecuteMock
    },
  }
})

const { GetCurrentInsightUseCase } = await import('./get-current-insight.use-case')

const insightRow = (
  overrides: Partial<PrismaInsightItem> = {},
): PrismaInsightItem => ({
  id: 'insight-1',
  userId: 'user-1',
  moodEntryId: null,
  cadence: 'daily',
  source: 'canned',
  locale: 'es',
  title: 'Title',
  body: 'Body',
  contextJson: { templateId: 'current-moon-mood', resolverTier: 'free' },
  readingJson: null,
  weeklyWindowKey: null,
  civilDayKey: null,
  templateId: null,
  createdAt: new Date(),
  ...overrides,
})

type GetOneArgs = {
  where: {
    cadence?: string
    OR: Array<Record<string, unknown>>
  }
}

describe('[GetCurrentInsightUseCase]', () => {
  beforeEach(() => {
    getUniqueMock.mockReset()
    getOneMock.mockReset()
    computeExecuteMock.mockClear()
  })

  it('Given no cadence param and a non-premium user whose most-recent row is weekly, should withhold it and return null', async () => {
    getUniqueMock.mockResolvedValue({ language: 'es', isPremium: false })
    getOneMock.mockResolvedValue(insightRow({ cadence: 'weekly' }))

    const result = await new GetCurrentInsightUseCase().execute('user-1', 'es')

    expect(result).toBeNull()
  })

  it('Given no cadence param and a non-premium user, should query daily rows only so a trial-era weekly cannot shadow the daily card', async () => {
    getUniqueMock.mockResolvedValue({ language: 'es', isPremium: false })
    getOneMock.mockResolvedValue(insightRow({ cadence: 'daily' }))

    await new GetCurrentInsightUseCase().execute('user-1', 'es')

    const args = getOneMock.mock.calls[0]?.[0] as GetOneArgs
    expect(args.where.cadence).toBe('daily')
  })

  it('Given no cadence param and a non-premium user whose most-recent row is daily at the free tier, should return the daily insight', async () => {
    getUniqueMock.mockResolvedValue({ language: 'es', isPremium: false })
    getOneMock.mockResolvedValue(insightRow({ cadence: 'daily' }))

    const result = await new GetCurrentInsightUseCase().execute('user-1', 'es')

    expect(result).not.toBeNull()
    expect(result?.cadence).toBe('daily')
  })

  it('Given a non-premium user whose newest day-cache row was persisted at the full tier (trial era), should withhold it and return null', async () => {
    getUniqueMock.mockResolvedValue({ language: 'es', isPremium: false })
    getOneMock.mockResolvedValue(
      insightRow({
        contextJson: {
          templateId: 'transit-aspect-to-natal',
          resolverTier: 'full',
          natalTarget: { kind: 'planet', key: 'moon' },
        },
      }),
    )

    const result = await new GetCurrentInsightUseCase().execute('user-1', 'es')

    expect(result).toBeNull()
  })

  it('Given a premium user whose newest day-cache row was persisted at the free tier, should withhold it and return null', async () => {
    getUniqueMock.mockResolvedValue({ language: 'es', isPremium: true })
    getOneMock.mockResolvedValue(
      insightRow({ contextJson: { templateId: 'current-moon-mood', resolverTier: 'free' } }),
    )

    const result = await new GetCurrentInsightUseCase().execute('user-1', 'es')

    expect(result).toBeNull()
  })

  it('Given a legacy day-cache row with no resolverTier stamp, should withhold it (silence over a possibly wrong-tier leftover)', async () => {
    getUniqueMock.mockResolvedValue({ language: 'es', isPremium: false })
    getOneMock.mockResolvedValue(
      insightRow({ contextJson: { templateId: 'current-moon-mood' } }),
    )

    const result = await new GetCurrentInsightUseCase().execute('user-1', 'es')

    expect(result).toBeNull()
  })

  it('Given a mood-entry AI insight, should serve it without a tier stamp (personal reflection, not tier-gated canned content)', async () => {
    getUniqueMock.mockResolvedValue({ language: 'es', isPremium: false })
    getOneMock.mockResolvedValue(
      insightRow({
        moodEntryId: 'entry-1',
        source: 'ai',
        contextJson: { kind: 'reflection' },
      }),
    )

    const result = await new GetCurrentInsightUseCase().execute('user-1', 'es')

    expect(result).not.toBeNull()
  })

  it('Given the daily read, should constrain day-cache rows to the current civil day window', async () => {
    getUniqueMock.mockResolvedValue({ language: 'es', isPremium: false })
    getOneMock.mockResolvedValue(null)

    await new GetCurrentInsightUseCase().execute('user-1', 'es')

    const args = getOneMock.mock.calls[0]?.[0] as GetOneArgs
    const dayCacheArm = args.where.OR.find(
      (arm) => arm['source'] === 'canned' && arm['cadence'] === 'daily',
    ) as { createdAt: { gte: Date } } | undefined
    expect(dayCacheArm).toBeDefined()
    expect(dayCacheArm?.createdAt.gte).toBeInstanceOf(Date)
    expect(dayCacheArm?.createdAt.gte.getTime()).toBeLessThanOrEqual(Date.now())
    expect(Date.now() - dayCacheArm!.createdAt.gte.getTime()).toBeLessThanOrEqual(
      24 * 60 * 60 * 1000 + 1,
    )
  })

  it('Given no cadence param and a premium user whose most-recent row is weekly, should return the weekly insight', async () => {
    getUniqueMock.mockResolvedValue({ language: 'es', isPremium: true })
    getOneMock.mockResolvedValue(insightRow({ cadence: 'weekly' }))

    const result = await new GetCurrentInsightUseCase().execute('user-1', 'es')

    expect(result).not.toBeNull()
    expect(result?.cadence).toBe('weekly')
  })

  it('Given an iOS client and a weekly written without the astrology layer, should return it', async () => {
    getUniqueMock.mockResolvedValue({ language: 'es', isPremium: true })
    getOneMock.mockResolvedValue(insightRow({ cadence: 'weekly', contextJson: { astrologyLayer: false } }))

    const result = await new GetCurrentInsightUseCase().execute('user-1', 'es', 'weekly', false)

    expect(result?.cadence).toBe('weekly')
  })

  it('Given an iOS client and a weekly written with the astrology layer, should withhold it', async () => {
    getUniqueMock.mockResolvedValue({ language: 'es', isPremium: true })
    getOneMock.mockResolvedValue(insightRow({ cadence: 'weekly', contextJson: { astrologyLayer: true } }))

    const result = await new GetCurrentInsightUseCase().execute('user-1', 'es', 'weekly', false)

    expect(result).toBeNull()
  })

  it('Given an iOS client and a legacy weekly without the marker, should withhold it', async () => {
    getUniqueMock.mockResolvedValue({ language: 'es', isPremium: true })
    getOneMock.mockResolvedValue(insightRow({ cadence: 'weekly', contextJson: { entryCount: 3 } }))

    const result = await new GetCurrentInsightUseCase().execute('user-1', 'es', 'weekly', false)

    expect(result).toBeNull()
  })

  const astrologyOnUser = {
    language: 'es',
    isPremium: true,
    astrologyEnabled: true,
    birthDate: '1990-05-17',
    birthTime: '14:30',
    birthPlace: 'Barcelona, Spain',
    birthPlaceLat: 41.38,
    birthPlaceLng: 2.17,
  }

  it('Given an Android client with astrology in effect and a weekly written with the layer, should return it', async () => {
    getUniqueMock.mockResolvedValue(astrologyOnUser)
    getOneMock.mockResolvedValue(insightRow({ cadence: 'weekly', contextJson: { astrologyLayer: true } }))

    const result = await new GetCurrentInsightUseCase().execute('user-1', 'es', 'weekly', true)

    expect(result?.cadence).toBe('weekly')
  })

  it('Given an Android client whose astrology is switched off and a weekly written with the layer, should withhold it', async () => {
    getUniqueMock.mockResolvedValue({ ...astrologyOnUser, astrologyEnabled: false })
    getOneMock.mockResolvedValue(insightRow({ cadence: 'weekly', contextJson: { astrologyLayer: true } }))

    const result = await new GetCurrentInsightUseCase().execute('user-1', 'es', 'weekly', true)

    expect(result).toBeNull()
  })

  it('Given no cadence param and astrology switched off with a newest layered weekly over an older daily, should fall through to the daily', async () => {
    getUniqueMock.mockResolvedValue({ ...astrologyOnUser, astrologyEnabled: false })
    getOneMock
      .mockResolvedValueOnce(insightRow({ id: 'weekly-1', cadence: 'weekly', contextJson: { astrologyLayer: true } }))
      .mockResolvedValueOnce(insightRow({ id: 'daily-1', cadence: 'daily', moodEntryId: 'entry-1' }))

    const result = await new GetCurrentInsightUseCase().execute('user-1', 'es', undefined, true)

    expect(result?.id).toBe('daily-1')
    expect(getOneMock).toHaveBeenCalledTimes(2)
    expect((getOneMock.mock.calls[1]?.[0] as { where: { NOT: unknown } }).where.NOT).toEqual({ cadence: 'weekly' })
  })

  it('Given no cadence param and astrology switched off with only a layered weekly, should return null', async () => {
    getUniqueMock.mockResolvedValue({ ...astrologyOnUser, astrologyEnabled: false })
    getOneMock
      .mockResolvedValueOnce(insightRow({ cadence: 'weekly', contextJson: { astrologyLayer: true } }))
      .mockResolvedValueOnce(null)

    const result = await new GetCurrentInsightUseCase().execute('user-1', 'es', undefined, true)

    expect(result).toBeNull()
  })

  it('Given an Android client whose birth data is incomplete and a weekly written with the layer, should withhold it', async () => {
    getUniqueMock.mockResolvedValue({ ...astrologyOnUser, birthTime: null })
    getOneMock.mockResolvedValue(insightRow({ cadence: 'weekly', contextJson: { astrologyLayer: true } }))

    const result = await new GetCurrentInsightUseCase().execute('user-1', 'es', 'weekly', true)

    expect(result).toBeNull()
  })

  it('Given an Android client whose astrology is off and a weekly written without the layer, should return it', async () => {
    getUniqueMock.mockResolvedValue({ language: 'es', isPremium: true })
    getOneMock.mockResolvedValue(insightRow({ cadence: 'weekly', contextJson: { astrologyLayer: false } }))

    const result = await new GetCurrentInsightUseCase().execute('user-1', 'es', 'weekly', true)

    expect(result?.cadence).toBe('weekly')
  })

  it('Given an Android client whose astrology is off and a legacy weekly without the marker, should return it', async () => {
    getUniqueMock.mockResolvedValue({ language: 'es', isPremium: true })
    getOneMock.mockResolvedValue(insightRow({ cadence: 'weekly', contextJson: { entryCount: 3 } }))

    const result = await new GetCurrentInsightUseCase().execute('user-1', 'es', 'weekly', true)

    expect(result?.cadence).toBe('weekly')
  })

  it('Given an iOS client, should exclude weekly from the default current insight query', async () => {
    getUniqueMock.mockResolvedValue({ language: 'es', isPremium: true })
    getOneMock.mockResolvedValue(insightRow({ cadence: 'daily', source: 'ai', moodEntryId: 'entry-1' }))

    const result = await new GetCurrentInsightUseCase().execute('user-1', 'es', undefined, false)

    const args = getOneMock.mock.calls[0]?.[0] as GetOneArgs
    expect(args.where.OR.some((arm) => arm['cadence'] === 'weekly')).toBe(false)
    expect(result?.cadence).toBe('daily')
  })

  it('Given cadence=weekly and a non-premium user, should early-out to null without a DB query', async () => {
    getUniqueMock.mockResolvedValue({ language: 'es', isPremium: false })

    const result = await new GetCurrentInsightUseCase().execute('user-1', 'es', 'weekly')

    expect(result).toBeNull()
    expect(getOneMock).not.toHaveBeenCalled()
  })

  it('Given cadence=horoscope and a non-premium user, should early-out to null without a DB query', async () => {
    getUniqueMock.mockResolvedValue({ language: 'es', isPremium: false })

    const result = await new GetCurrentInsightUseCase().execute('user-1', 'es', 'horoscope')

    expect(result).toBeNull()
    expect(getOneMock).not.toHaveBeenCalled()
  })

  it('Given no cadence param and a non-premium user whose most-recent row is a horoscope, should withhold it and return null', async () => {
    getUniqueMock.mockResolvedValue({ language: 'es', isPremium: false })
    getOneMock.mockResolvedValue(insightRow({ cadence: 'horoscope' }))

    const result = await new GetCurrentInsightUseCase().execute('user-1', 'es')

    expect(result).toBeNull()
  })

  it('Given cadence=horoscope and a premium user, should return the horoscope insight', async () => {
    getUniqueMock.mockResolvedValue({ language: 'es', isPremium: true })
    getOneMock.mockResolvedValue(insightRow({ cadence: 'horoscope' }))

    const result = await new GetCurrentInsightUseCase().execute('user-1', 'es', 'horoscope')

    expect(result).not.toBeNull()
    expect(result?.cadence).toBe('horoscope')
  })

  it('Given cadence=horoscope, should constrain the query to the current per-locale week window key', async () => {
    getUniqueMock.mockResolvedValue({
      language: 'es',
      isPremium: true,
      locationLat: null,
      locationLng: null,
    })
    getOneMock.mockResolvedValue(null)

    await new GetCurrentInsightUseCase().execute('user-1', 'es', 'horoscope')

    const where = getOneMock.mock.calls[0]?.[0]?.where
    expect(where.cadence).toBe('horoscope')
    expect(typeof where.weeklyWindowKey).toBe('string')
    expect(where.weeklyWindowKey).toMatch(/\|es$/)
    expect(where.locale).toBe('es')
  })

  it('Given a stale (previous) week is all that exists, should return null so the client re-dispatches this week', async () => {
    getUniqueMock.mockResolvedValue({
      language: 'es',
      isPremium: true,
      locationLat: null,
      locationLng: null,
    })
    getOneMock.mockResolvedValue(null)

    const result = await new GetCurrentInsightUseCase().execute('user-1', 'es', 'horoscope')

    expect(result).toBeNull()
  })

  it('Given cadence=horoscope in EN and ES, should look up distinct per-locale window keys', async () => {
    getUniqueMock.mockResolvedValue({
      language: 'es',
      isPremium: true,
      locationLat: null,
      locationLng: null,
    })
    getOneMock.mockResolvedValue(null)

    await new GetCurrentInsightUseCase().execute('user-1', 'es', 'horoscope')
    await new GetCurrentInsightUseCase().execute('user-1', 'en', 'horoscope')

    const esKey = getOneMock.mock.calls[0]?.[0]?.where?.weeklyWindowKey
    const enKey = getOneMock.mock.calls[1]?.[0]?.where?.weeklyWindowKey
    expect(esKey).toMatch(/\|es$/)
    expect(enKey).toMatch(/\|en$/)
    expect(esKey).not.toBe(enKey)
  })

  it('Given no cadence param, should exclude both natal-story and horoscope from the daily slot query', async () => {
    getUniqueMock.mockResolvedValue({
      language: 'es',
      isPremium: true,
      locationLat: null,
      locationLng: null,
    })
    getOneMock.mockResolvedValue(insightRow({ cadence: 'daily' }))

    await new GetCurrentInsightUseCase().execute('user-1', 'es')

    const where = getOneMock.mock.calls[0]?.[0]?.where
    expect(where.cadence).toEqual({ notIn: ['natal-story', 'horoscope'] })
  })

  it('Given the daily direct-read path, should recompute the current-day cache before reading so a tier flip cannot serve a stale wrong-tier row', async () => {
    getUniqueMock.mockResolvedValue({ language: 'es', isPremium: false })
    getOneMock.mockResolvedValue(insightRow({ cadence: 'daily' }))

    await new GetCurrentInsightUseCase().execute('user-1', 'es')

    expect(computeExecuteMock).toHaveBeenCalledTimes(1)
    expect(computeExecuteMock).toHaveBeenCalledWith('user-1', 'es', undefined, true)
    expect(computeExecuteMock.mock.invocationCallOrder[0]).toBeLessThan(
      getOneMock.mock.invocationCallOrder[0]!,
    )
  })

  it('Given cadence=weekly for a premium user, should not trigger a daily recompute', async () => {
    getUniqueMock.mockResolvedValue({ language: 'es', isPremium: true })
    getOneMock.mockResolvedValue(insightRow({ cadence: 'weekly' }))

    await new GetCurrentInsightUseCase().execute('user-1', 'es', 'weekly')

    expect(computeExecuteMock).not.toHaveBeenCalled()
  })

  it('Given cadence=horoscope for a premium user, should not trigger a daily recompute (horoscope rows are dispatched, not day-computed)', async () => {
    getUniqueMock.mockResolvedValue({
      language: 'es',
      isPremium: true,
      locationLat: null,
      locationLng: null,
    })
    getOneMock.mockResolvedValue(insightRow({ cadence: 'horoscope' }))

    await new GetCurrentInsightUseCase().execute('user-1', 'es', 'horoscope')

    expect(computeExecuteMock).not.toHaveBeenCalled()
  })

  it('Given cadence=natal-story for a premium user, should not trigger a daily recompute', async () => {
    getUniqueMock.mockResolvedValue({ language: 'es', isPremium: true })
    getOneMock.mockResolvedValue(insightRow({ cadence: 'natal-story' }))

    await new GetCurrentInsightUseCase().execute('user-1', 'es', 'natal-story')

    expect(computeExecuteMock).not.toHaveBeenCalled()
  })

  it('Given isPremium false and an active trial, should treat cadence=weekly as premium (trial grants full access)', async () => {
    getUniqueMock.mockResolvedValue({
      language: 'es',
      isPremium: false,
      trialEndsAt: new Date(Date.now() + 24 * 60 * 60 * 1000),
    })
    getOneMock.mockResolvedValue(insightRow({ cadence: 'weekly' }))

    const result = await new GetCurrentInsightUseCase().execute('user-1', 'es', 'weekly')

    expect(result).not.toBeNull()
    expect(result?.cadence).toBe('weekly')
  })

  it('Given isPremium false and an expired trial, should early-out cadence=weekly to null', async () => {
    getUniqueMock.mockResolvedValue({
      language: 'es',
      isPremium: false,
      trialEndsAt: new Date(Date.now() - 24 * 60 * 60 * 1000),
    })

    const result = await new GetCurrentInsightUseCase().execute('user-1', 'es', 'weekly')

    expect(result).toBeNull()
    expect(getOneMock).not.toHaveBeenCalled()
  })

  describe('capability gate', () => {
    const whereOf = (): Record<string, unknown> =>
      (getOneMock.mock.calls[0]?.[0] as { where: Record<string, unknown> }).where

    const dayCacheBranch = {
      cadence: 'daily',
      source: 'canned',
      moodEntryId: null,
      createdAt: { gte: expect.any(Date) },
    }

    it('Given no capability header, should query exactly what it queried before the gate existed', async () => {
      getUniqueMock.mockResolvedValue({ language: 'es', isPremium: true })
      getOneMock.mockResolvedValue(null)

      await new GetCurrentInsightUseCase().execute('user-1', 'es')

      expect(whereOf()).toEqual({
        userId: 'user-1',
        locale: 'es',
        cadence: { notIn: ['natal-story', 'horoscope'] },
        OR: [{ cadence: 'weekly' }, { moodEntryId: { not: null } }, dayCacheBranch],
      })
      expect(computeExecuteMock).toHaveBeenCalledWith('user-1', 'es', undefined, true)
    })

    it('Given a declaring client, should query exactly what a client with no header queries', async () => {
      getUniqueMock.mockResolvedValue({ language: 'es', isPremium: true })
      getOneMock.mockResolvedValue(null)

      await new GetCurrentInsightUseCase().execute('user-1', 'es')
      const noHeaderWhere = whereOf()
      getOneMock.mockClear()
      await new GetCurrentInsightUseCase().execute('user-1', 'es', undefined, true)

      expect(whereOf()).toEqual(noHeaderWhere)
    })

    it('Given a client that does not declare astrology, should never read the canned day-cache branch', async () => {
      getUniqueMock.mockResolvedValue({ language: 'es', isPremium: true })
      getOneMock.mockResolvedValue(null)

      await new GetCurrentInsightUseCase().execute('user-1', 'es', undefined, false)

      expect(whereOf()).toEqual({
        userId: 'user-1',
        locale: 'es',
        cadence: { notIn: ['natal-story', 'horoscope'] },
        OR: [{ moodEntryId: { not: null } }],
      })
      expect(computeExecuteMock).toHaveBeenCalledWith('user-1', 'es', undefined, false)
    })

    it('Given an explicit daily cadence and a client that does not declare astrology, should exclude canned day-cache rows', async () => {
      getUniqueMock.mockResolvedValue({ language: 'es', isPremium: false })
      getOneMock.mockResolvedValue(null)

      await new GetCurrentInsightUseCase().execute('user-1', 'es', 'daily', false)

      expect(whereOf()).toEqual({
        userId: 'user-1',
        locale: 'es',
        cadence: 'daily',
        NOT: { cadence: 'daily', source: 'canned', moodEntryId: null },
      })
    })

    it.each(['horoscope', 'natal-story'] as const)(
      'Given a premium user asking for %s from a client that does not declare astrology, should return null without reading',
      async (cadence) => {
        getUniqueMock.mockResolvedValue({ language: 'es', isPremium: true })
        getOneMock.mockResolvedValue(insightRow({ cadence }))

        const result = await new GetCurrentInsightUseCase().execute('user-1', 'es', cadence, false)

        expect(result).toBeNull()
        expect(getOneMock).not.toHaveBeenCalled()
      },
    )

    it.each(['horoscope', 'natal-story'] as const)(
      'Given a premium user asking for %s from a client with no header, should still read it',
      async (cadence) => {
        getUniqueMock.mockResolvedValue({ language: 'es', isPremium: true })
        getOneMock.mockResolvedValue(insightRow({ cadence }))

        const result = await new GetCurrentInsightUseCase().execute('user-1', 'es', cadence)

        expect(result?.cadence).toBe(cadence)
      },
    )
  })
})

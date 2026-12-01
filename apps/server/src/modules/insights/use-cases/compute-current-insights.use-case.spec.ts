import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'
import { Prisma } from '@prisma/client'
import { FormatRegistry } from '@sinclair/typebox'

const ISO_DATE_TIME = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(\.\d+)?(Z|[+-]\d{2}:\d{2})$/
FormatRegistry.Set('date-time', (value) => ISO_DATE_TIME.test(value))

const {
  userGetUniqueSpy,
  insightCreateManySpy,
  insightGetManySpy,
  insightFindActiveSinceSpy,
  insightDeleteManySpy,
  glimpseEventGetManySpy,
  selectActiveInsightsSpy,
  getTransitSnapshotSpy,
} = vi.hoisted(() => {
  return {
    userGetUniqueSpy: vi.fn(),
    insightCreateManySpy: vi.fn(
      async (args: { data: Array<Record<string, unknown>> }) =>
        args.data.map((row, index) => ({
          id: `row-stub-${index}`,
          userId: row.userId as string,
          moodEntryId: null,
          cadence: row.cadence as string,
          source: row.source as string,
          locale: row.locale as string,
          title: row.title as string,
          body: row.body as string,
          contextJson: row.contextJson,
          weeklyWindowKey: null,
          civilDayKey: row.civilDayKey as string,
          templateId: row.templateId as string,
          createdAt: new Date('2026-04-15T00:00:00Z'),
        })),
    ),
    insightGetManySpy: vi.fn(async () => [] as unknown[]),
    insightFindActiveSinceSpy: vi.fn(
      async (_userId: string, _since: Date, _locale: string) => [] as unknown[],
    ),
    insightDeleteManySpy: vi.fn(async (_args: unknown) => ({ count: 0 })),
    glimpseEventGetManySpy: vi.fn(async (_args: unknown) => [] as unknown[]),
    selectActiveInsightsSpy: vi.fn(),
    getTransitSnapshotSpy: vi.fn<
      (...args: unknown[]) => unknown | null
    >(() => null),
  }
})

vi.mock('../../auth/repositories/user.repository', () => ({
  UserRepository: class {
    getUnique = userGetUniqueSpy
  },
}))

vi.mock('../repositories/insight-item.repository', () => ({
  InsightItemRepository: class {
    createManyAndReturn = insightCreateManySpy
    getMany = insightGetManySpy
    findActiveSince = insightFindActiveSinceSpy
    deleteMany = insightDeleteManySpy
  },
}))

vi.mock('../repositories/glimpse-event.repository', () => ({
  GlimpseEventRepository: class {
    getMany = glimpseEventGetManySpy
  },
}))

vi.mock('@tides/insights', async () => {
  const actual: Record<string, unknown> = await vi.importActual('@tides/insights')
  return {
    ...actual,
    selectActiveInsights: selectActiveInsightsSpy,
  }
})

vi.mock('@tides/astro', async () => {
  const actual: Record<string, unknown> = await vi.importActual('@tides/astro')
  return {
    ...actual,
    getTransitSnapshot: (...args: unknown[]) => {
      const override = getTransitSnapshotSpy(...args)
      if (override !== null) return override
      return (actual.getTransitSnapshot as (...a: unknown[]) => unknown)(...args)
    },
  }
})

import {
  ComputeCurrentInsightsUseCase,
  resolveResolverTier,
} from './compute-current-insights.use-case'
import { resetSkyCache } from '../../../services/astro-cache/sky-cache'

const SAGAN = {
  birthDate: new Date('1934-11-09'),
  birthTime: '17:05',
  birthPlace: 'New York, NY',
  birthPlaceLat: 40.7128,
  birthPlaceLng: -74.006,
  locationLat: 40.7128,
  locationLng: -74.006,
}

const SAGAN_CHART = {
  positions: {
    sun: { sign: 'Scorpio', degreeInSign: 17, house: 11, uncertain: false },
    moon: { sign: 'Aries', degreeInSign: 5, house: 3, uncertain: false },
    mercury: { sign: 'Sagittarius', degreeInSign: 2, house: 11, uncertain: false },
    venus: { sign: 'Sagittarius', degreeInSign: 28, house: 12, uncertain: false },
    mars: { sign: 'Capricorn', degreeInSign: 22, house: 1, uncertain: false },
    jupiter: { sign: 'Libra', degreeInSign: 11, house: 9, uncertain: false },
    saturn: { sign: 'Aquarius', degreeInSign: 1, house: 1, uncertain: false },
    uranus: { sign: 'Aries', degreeInSign: 28, house: 4, uncertain: false },
    neptune: { sign: 'Virgo', degreeInSign: 12, house: 8, uncertain: false },
    pluto: { sign: 'Cancer', degreeInSign: 25, house: 7, uncertain: false },
  },
  angles: {
    asc: { sign: 'Capricorn', degreeInSign: 4 },
    mc: { sign: 'Scorpio', degreeInSign: 2 },
    dsc: { sign: 'Cancer', degreeInSign: 4 },
    ic: { sign: 'Taurus', degreeInSign: 2 },
  },
  housesReliable: true,
  tier: 'full',
  cuspUncertainBodies: [],
  chartIntegrity: 'ok',
}

const PINNED_TRANSIT_SNAPSHOT = {
  capturedAt: '2026-04-15T12:00:00Z',
  positions: {
    sun: { sign: 'Taurus', degree: 5 },
    moon: { sign: 'Aries', degree: 5 },
    mercury: { sign: 'Aries', degree: 5 },
    venus: { sign: 'Aries', degree: 5 },
    mars: { sign: 'Aries', degree: 5 },
    jupiter: { sign: 'Aries', degree: 5 },
    saturn: { sign: 'Aries', degree: 5 },
  },
}
const PINNED_SIGN_SIG =
  'sun:Taurus|moon:Aries|mercury:Aries|venus:Aries|mars:Aries'

const SAMPLE_ACTIVE_INSIGHT = {
  templateId: 'current-moon-mood-aries',
  phase: null,
  eventKey: 'current-moon-mood-aries',
  cadenceKey: 'current-moon-mood-aries|current-moon-mood-aries|',
  copy: { title: '', body: 'Aries Moon body text.' },
  contextJson: { sign: 'aries', natalHouse: null, tier: 'full' },
  priority: 3,
  tier: 'free' as const,
}

describe('[ComputeCurrentInsightsUseCase] full chart + sky', () => {
  beforeEach(() => {
    userGetUniqueSpy.mockReset()
    insightCreateManySpy.mockClear()
    resetSkyCache()
    insightGetManySpy.mockReset().mockResolvedValue([])
    insightFindActiveSinceSpy.mockReset().mockResolvedValue([])
    insightDeleteManySpy.mockReset().mockResolvedValue({ count: 0 })
    selectActiveInsightsSpy.mockReset()
    getTransitSnapshotSpy.mockReset().mockReturnValue(null)
  })

  it('Given a Full-tier user + non-empty active insights, should persist one InsightItem per active row with body-only and contextJson carrying templateId', async () => {
    userGetUniqueSpy.mockResolvedValue({
      language: 'en',
      natalChart: SAGAN_CHART,
      birthDate: SAGAN.birthDate,
      birthTime: SAGAN.birthTime,
      birthPlace: SAGAN.birthPlace,
      birthPlaceLat: SAGAN.birthPlaceLat,
      birthPlaceLng: SAGAN.birthPlaceLng,
      locationLat: SAGAN.locationLat,
      locationLng: SAGAN.locationLng,
      astrologyEnabled: true,
      isPremium: true,
    })
    selectActiveInsightsSpy.mockReturnValue([SAMPLE_ACTIVE_INSIGHT])

    const result = await new ComputeCurrentInsightsUseCase().execute('user-123')

    expect(selectActiveInsightsSpy).toHaveBeenCalledTimes(1)
    const callArg = selectActiveInsightsSpy.mock.calls[0]?.[0] as {
      tier: string
      lang: string
      chart: unknown
      sky: { positions: Record<string, unknown> }
      transitAbsLongitudes: Record<string, number>
      nextDayTransits?: Record<string, number>
      natalHouseCusps?: number[]
      lunation?: { event: string; isEclipse: boolean } | null
      mercuryStation?: unknown
    }
    expect(callArg.tier).toBe('full')
    expect(callArg.lang).toBe('en')
    expect(callArg.chart).not.toBeNull()
    expect(Object.keys(callArg.sky.positions).length).toBeGreaterThan(0)
    expect(Object.keys(callArg.transitAbsLongitudes).length).toBeGreaterThan(0)
    expect(callArg.nextDayTransits).toBeDefined()
    expect(callArg.natalHouseCusps).toBeDefined()
    expect(callArg.natalHouseCusps).toHaveLength(12)
    const validStations = [
      null,
      'pre-shadow',
      'stationing-rx',
      'mid-rx',
      'stationing-direct',
      'post-shadow',
    ]
    expect(validStations).toContain(callArg.mercuryStation)

    expect(insightCreateManySpy).toHaveBeenCalledTimes(1)
    const persistArgs = insightCreateManySpy.mock.calls[0]?.[0] as {
      data: Array<{
        userId: string
        cadence: string
        source: string
        locale: string
        title: string
        body: string
        civilDayKey: string
        templateId: string
        contextJson: {
          templateId: string
          eventKey: string
          phase: string | null
          civilDayKey: string
        }
      }>
    }
    expect(persistArgs.data).toHaveLength(1)
    const persisted = persistArgs.data[0]!
    expect(persisted.userId).toBe('user-123')
    expect(persisted.cadence).toBe('daily')
    expect(persisted.source).toBe('canned')
    expect(persisted.locale).toBe('en')
    expect(persisted.title).toBe('')
    expect(persisted.body).toBe('Aries Moon body text.')
    expect(persisted.civilDayKey).toMatch(/^\d{4}-\d{2}-\d{2}$/)
    expect(persisted.templateId).toBe('current-moon-mood-aries')
    expect(persisted.contextJson.templateId).toBe('current-moon-mood-aries')
    expect(persisted.contextJson.eventKey).toBe('current-moon-mood-aries')
    expect(persisted.contextJson.phase).toBeNull()
    expect(persisted.contextJson.civilDayKey).toBe(persisted.civilDayKey)

    expect(result.active).toHaveLength(1)
    expect(result.items).toHaveLength(1)
  })
})

describe('[ComputeCurrentInsightsUseCase] no chart', () => {
  beforeEach(() => {
    userGetUniqueSpy.mockReset()
    insightCreateManySpy.mockClear()
    resetSkyCache()
    insightGetManySpy.mockReset().mockResolvedValue([])
    insightFindActiveSinceSpy.mockReset().mockResolvedValue([])
    insightDeleteManySpy.mockReset().mockResolvedValue({ count: 0 })
    selectActiveInsightsSpy.mockReset()
    getTransitSnapshotSpy.mockReset().mockReturnValue(null)
  })

  it('Given incomplete birth data despite a current location, should keep astrology off and skip the resolver', async () => {
    userGetUniqueSpy.mockResolvedValue({
      language: 'es',
      natalChart: null,
      birthDate: null,
      birthTime: null,
      birthPlaceLat: null,
      birthPlaceLng: null,
      locationLat: 41.39,
      locationLng: 2.16,
    })
    selectActiveInsightsSpy.mockReturnValue([])

    const result = await new ComputeCurrentInsightsUseCase().execute('user-456')

    expect(selectActiveInsightsSpy).not.toHaveBeenCalled()
    expect(insightCreateManySpy).not.toHaveBeenCalled()
    expect(result.items).toHaveLength(0)
  })

  it('Given no complete birth package, should fail closed without computing fallback astrology', async () => {
    userGetUniqueSpy.mockResolvedValue({
      language: 'en',
      natalChart: null,
      birthDate: null,
      birthTime: null,
      birthPlaceLat: null,
      birthPlaceLng: null,
      locationLat: null,
      locationLng: null,
    })
    selectActiveInsightsSpy.mockReturnValue([])

    const result = await new ComputeCurrentInsightsUseCase().execute('user-789')

    expect(selectActiveInsightsSpy).not.toHaveBeenCalled()

    expect(insightCreateManySpy).not.toHaveBeenCalled()
    expect(result.items).toHaveLength(0)
    expect(result.active).toHaveLength(0)
  })
})

describe('[ComputeCurrentInsightsUseCase] tier gating', () => {
  beforeEach(() => {
    userGetUniqueSpy.mockReset()
    insightCreateManySpy.mockClear()
    resetSkyCache()
    insightGetManySpy.mockReset().mockResolvedValue([])
    insightFindActiveSinceSpy.mockReset().mockResolvedValue([])
    insightDeleteManySpy.mockReset().mockResolvedValue({ count: 0 })
    selectActiveInsightsSpy.mockReset()
    getTransitSnapshotSpy.mockReset().mockReturnValue(null)
  })

  it('Given resolveResolverTier, should map premium→full and non-premium→free (unified per-user gate)', () => {
    expect(resolveResolverTier(true)).toBe('full')
    expect(resolveResolverTier(false)).toBe('free')
  })

  it('Given a non-premium user, should pass tier=free to the resolver so natal families are filtered server-side', async () => {
    userGetUniqueSpy.mockResolvedValue({
      language: 'pt-br',
      natalChart: SAGAN_CHART,
      birthDate: SAGAN.birthDate,
      birthTime: SAGAN.birthTime,
      birthPlace: SAGAN.birthPlace,
      birthPlaceLat: SAGAN.birthPlaceLat,
      birthPlaceLng: SAGAN.birthPlaceLng,
      locationLat: SAGAN.locationLat,
      locationLng: SAGAN.locationLng,
      astrologyEnabled: true,
      isPremium: false,
    })
    selectActiveInsightsSpy.mockReturnValue([])

    await new ComputeCurrentInsightsUseCase().execute('user-free')

    const callArg = selectActiveInsightsSpy.mock.calls[0]?.[0] as { tier: string }
    expect(callArg.tier).toBe('free')
  })

  it('Given a premium user, should pass tier=full to the resolver so natal + premium astro content surfaces', async () => {
    userGetUniqueSpy.mockResolvedValue({
      language: 'pt-br',
      natalChart: SAGAN_CHART,
      birthDate: SAGAN.birthDate,
      birthTime: SAGAN.birthTime,
      birthPlace: SAGAN.birthPlace,
      birthPlaceLat: SAGAN.birthPlaceLat,
      birthPlaceLng: SAGAN.birthPlaceLng,
      locationLat: SAGAN.locationLat,
      locationLng: SAGAN.locationLng,
      astrologyEnabled: true,
      isPremium: true,
    })
    selectActiveInsightsSpy.mockReturnValue([])

    await new ComputeCurrentInsightsUseCase().execute('user-premium')

    const callArg = selectActiveInsightsSpy.mock.calls[0]?.[0] as { tier: string }
    expect(callArg.tier).toBe('full')
  })

  it('Should decode `recentSurfaces` from prior InsightItem rows whose contextJson carries templateId/eventKey/phase', async () => {
    userGetUniqueSpy.mockResolvedValue({
      language: 'en',
      natalChart: SAGAN_CHART,
      birthDate: SAGAN.birthDate,
      birthTime: SAGAN.birthTime,
      birthPlace: SAGAN.birthPlace,
      birthPlaceLat: SAGAN.birthPlaceLat,
      birthPlaceLng: SAGAN.birthPlaceLng,
      locationLat: SAGAN.locationLat,
      locationLng: SAGAN.locationLng,
      astrologyEnabled: true,
    })
    insightGetManySpy.mockResolvedValue([
      {
        contextJson: {
          eventKey: 'current-moon-mood-aries',
          templateId: 'current-moon-mood-aries',
          phase: null,
        },
        createdAt: new Date('2026-04-10T00:00:00Z'),
      },
      {
        contextJson: {
          eventKey: 'lunar-event-full-moon-on-natal-sun@2026-04-13',
          phase: null,
        },
        createdAt: new Date('2026-04-13T00:00:00Z'),
      },
      { contextJson: { foo: 'bar' }, createdAt: new Date('2026-04-12T00:00:00Z') },
    ])
    selectActiveInsightsSpy.mockReturnValue([])

    await new ComputeCurrentInsightsUseCase().execute('user-recent')

    const callArg = selectActiveInsightsSpy.mock.calls[0]?.[0] as {
      recentSurfaces: { eventKey: string; templateId: string; phase: string | null }[]
    }
    expect(callArg.recentSurfaces).toHaveLength(2)
    expect(callArg.recentSurfaces[0]?.eventKey).toBe('current-moon-mood-aries')
    expect(callArg.recentSurfaces[0]?.templateId).toBe('current-moon-mood-aries')
    expect(callArg.recentSurfaces[1]?.eventKey).toBe(
      'lunar-event-full-moon-on-natal-sun@2026-04-13',
    )
    expect(callArg.recentSurfaces[1]?.templateId).toBe(
      'lunar-event-full-moon-on-natal-sun@2026-04-13',
    )
  })

  it('Should exclude pattern and pattern-eval cadences from the recent-surface cooldown pool query', async () => {
    userGetUniqueSpy.mockResolvedValue({
      language: 'en',
      natalChart: SAGAN_CHART,
      birthDate: SAGAN.birthDate,
      birthTime: SAGAN.birthTime,
      birthPlace: SAGAN.birthPlace,
      birthPlaceLat: SAGAN.birthPlaceLat,
      birthPlaceLng: SAGAN.birthPlaceLng,
      locationLat: SAGAN.locationLat,
      locationLng: SAGAN.locationLng,
      astrologyEnabled: true,
    })
    selectActiveInsightsSpy.mockReturnValue([])

    await new ComputeCurrentInsightsUseCase().execute('user-cadence-filter')

    const recentRowsArgs = (insightGetManySpy.mock.calls[0] as unknown[] | undefined)?.[0] as {
      where: { cadence?: { notIn: string[] } }
    }
    expect(recentRowsArgs.where.cadence).toEqual({ notIn: ['pattern', 'pattern-eval'] })
  })
})

describe('[ComputeCurrentInsightsUseCase] astrology layer gating', () => {
  const layerUser = (overrides: Record<string, unknown> = {}): Record<string, unknown> => ({
    language: 'en',
    natalChart: SAGAN_CHART,
    birthDate: SAGAN.birthDate,
    birthTime: SAGAN.birthTime,
    birthPlace: SAGAN.birthPlace,
    birthPlaceLat: SAGAN.birthPlaceLat,
    birthPlaceLng: SAGAN.birthPlaceLng,
    locationLat: SAGAN.locationLat,
    locationLng: SAGAN.locationLng,
    isPremium: true,
    astrologyEnabled: true,
    ...overrides,
  })

  beforeEach(() => {
    userGetUniqueSpy.mockReset()
    insightCreateManySpy.mockClear()
    resetSkyCache()
    insightGetManySpy.mockReset().mockResolvedValue([])
    insightFindActiveSinceSpy.mockReset().mockResolvedValue([])
    insightDeleteManySpy.mockReset().mockResolvedValue({ count: 0 })
    selectActiveInsightsSpy.mockReset()
    getTransitSnapshotSpy.mockReset().mockReturnValue(null)
  })

  it('Given astrologyEnabled false, should return empty items/active without reading the cache or calling the resolver', async () => {
    userGetUniqueSpy.mockResolvedValue(layerUser({ astrologyEnabled: false }))

    const result = await new ComputeCurrentInsightsUseCase().execute('user-layer-off')

    expect(result).toEqual({ items: [], active: [] })
    expect(insightFindActiveSinceSpy).not.toHaveBeenCalled()
    expect(selectActiveInsightsSpy).not.toHaveBeenCalled()
    expect(insightCreateManySpy).not.toHaveBeenCalled()
  })

  it('Given astrologyEnabled true, should compute and persist as usual', async () => {
    userGetUniqueSpy.mockResolvedValue(layerUser({ astrologyEnabled: true }))
    selectActiveInsightsSpy.mockReturnValue([SAMPLE_ACTIVE_INSIGHT])

    const result = await new ComputeCurrentInsightsUseCase().execute('user-layer-on')

    expect(selectActiveInsightsSpy).toHaveBeenCalledTimes(1)
    expect(insightCreateManySpy).toHaveBeenCalledTimes(1)
    expect(result.items).toHaveLength(1)
  })

  it('Given a cached row written while the layer was on, should not be reused after the user toggles the layer off (handled by the early return, not stale reuse)', async () => {
    userGetUniqueSpy.mockResolvedValue(layerUser({ astrologyEnabled: false }))
    insightFindActiveSinceSpy.mockResolvedValue([
      {
        id: 'row-on',
        userId: 'user-toggle',
        moodEntryId: null,
        cadence: 'daily',
        source: 'canned',
        locale: 'en',
        title: '',
        body: 'Written while the layer was on.',
        contextJson: {
          templateId: 'current-moon-mood-aries',
          eventKey: 'current-moon-mood-aries',
          phase: null,
          schemaVersion: 14,
          signSig: 'anything',
          resolverTier: 'full',
          astrologyEnabled: true,
        },
        createdAt: new Date(),
      },
    ])

    const result = await new ComputeCurrentInsightsUseCase().execute('user-toggle')

    expect(result).toEqual({ items: [], active: [] })
    expect(insightFindActiveSinceSpy).not.toHaveBeenCalled()
  })

  it('Given a cached row stamped astrologyEnabled=false and the user has since toggled the layer on, should treat the cache as stale and recompute', async () => {
    userGetUniqueSpy.mockResolvedValue(layerUser({ astrologyEnabled: true }))
    insightFindActiveSinceSpy.mockResolvedValue([
      {
        id: 'row-off',
        userId: 'user-toggle-on',
        moodEntryId: null,
        cadence: 'daily',
        source: 'canned',
        locale: 'en',
        title: '',
        body: 'Written while the layer was off.',
        contextJson: {
          templateId: 'current-moon-mood-aries',
          eventKey: 'current-moon-mood-aries',
          phase: null,
          schemaVersion: 14,
          signSig: PINNED_SIGN_SIG,
          resolverTier: 'full',
          astrologyEnabled: false,
        },
        createdAt: new Date(),
      },
    ])
    getTransitSnapshotSpy.mockReturnValue(PINNED_TRANSIT_SNAPSHOT)
    selectActiveInsightsSpy.mockReturnValue([SAMPLE_ACTIVE_INSIGHT])

    const result = await new ComputeCurrentInsightsUseCase().execute('user-toggle-on')

    expect(selectActiveInsightsSpy).toHaveBeenCalledTimes(1)
    expect(result.items).toHaveLength(1)
  })

  it('Given a stored layer that is on but a client that does not declare astrology, should return empty without reading the day cache or composing', async () => {
    userGetUniqueSpy.mockResolvedValue(layerUser({ astrologyEnabled: true }))
    insightFindActiveSinceSpy.mockResolvedValue([
      {
        id: 'row-warm',
        userId: 'user-ios',
        moodEntryId: null,
        cadence: 'daily',
        source: 'canned',
        locale: 'en',
        title: '',
        body: 'Warmed by a declaring client.',
        contextJson: {
          templateId: 'current-moon-mood-aries',
          schemaVersion: 14,
          signSig: PINNED_SIGN_SIG,
          resolverTier: 'full',
          astrologyEnabled: true,
        },
        createdAt: new Date(),
      },
    ])

    const result = await new ComputeCurrentInsightsUseCase().execute('user-ios', undefined, undefined, false)

    expect(result).toEqual({ items: [], active: [] })
    expect(insightFindActiveSinceSpy).not.toHaveBeenCalled()
    expect(insightDeleteManySpy).not.toHaveBeenCalled()
    expect(insightCreateManySpy).not.toHaveBeenCalled()
    expect(selectActiveInsightsSpy).not.toHaveBeenCalled()
  })

  it('Given a declaring client after a non-declaring request, should still compute and persist the astrology items', async () => {
    userGetUniqueSpy.mockResolvedValue(layerUser({ astrologyEnabled: true }))
    selectActiveInsightsSpy.mockReturnValue([SAMPLE_ACTIVE_INSIGHT])

    await new ComputeCurrentInsightsUseCase().execute('user-mixed', undefined, undefined, false)
    const result = await new ComputeCurrentInsightsUseCase().execute('user-mixed', undefined, undefined, true)

    expect(selectActiveInsightsSpy).toHaveBeenCalledTimes(1)
    expect(insightCreateManySpy).toHaveBeenCalledTimes(1)
    expect(result.items).toHaveLength(1)
  })
})

describe('[ComputeCurrentInsightsUseCase] day-cache (Phase 4d-1)', () => {
  beforeEach(() => {
    userGetUniqueSpy.mockReset()
    insightCreateManySpy.mockClear()
    resetSkyCache()
    insightGetManySpy.mockReset().mockResolvedValue([])
    insightFindActiveSinceSpy.mockReset().mockResolvedValue([])
    insightDeleteManySpy.mockReset().mockResolvedValue({ count: 0 })
    selectActiveInsightsSpy.mockReset()
    getTransitSnapshotSpy.mockReset().mockReturnValue(null)
  })

  const SAGAN_USER_PAYLOAD = {
    language: 'en',
    natalChart: SAGAN_CHART,
    birthDate: SAGAN.birthDate,
    birthTime: SAGAN.birthTime,
    birthPlace: SAGAN.birthPlace,
    birthPlaceLat: SAGAN.birthPlaceLat,
    birthPlaceLng: SAGAN.birthPlaceLng,
    locationLat: SAGAN.locationLat,
    locationLng: SAGAN.locationLng,
    isPremium: true,
    astrologyEnabled: true,
  }

  it("Given today's compute already persisted catalog rows with matching schemaVersion + signSig, should short-circuit, return cached items, and skip recompute + persist", async () => {
    userGetUniqueSpy.mockResolvedValue(SAGAN_USER_PAYLOAD)
    getTransitSnapshotSpy.mockReturnValue(PINNED_TRANSIT_SNAPSHOT)
    const cachedRow = {
      id: 'cached-row',
      userId: 'user-cache',
      moodEntryId: null,
      cadence: 'daily',
      source: 'canned',
      locale: 'en',
      title: '',
      body: 'A previously persisted Aries Moon body.',
      contextJson: {
        templateId: 'current-moon-mood-aries',
        eventKey: 'current-moon-mood-aries',
        phase: null,
        schemaVersion: 14,
        signSig: PINNED_SIGN_SIG,
        resolverTier: 'full',
        astrologyEnabled: true,
      },
      createdAt: new Date(),
    }
    insightFindActiveSinceSpy.mockResolvedValue([cachedRow])

    const result = await new ComputeCurrentInsightsUseCase().execute('user-cache')

    expect(insightFindActiveSinceSpy).toHaveBeenCalledTimes(1)
    expect(insightFindActiveSinceSpy.mock.calls[0]?.[0]).toBe('user-cache')
    expect(selectActiveInsightsSpy).not.toHaveBeenCalled()
    expect(insightCreateManySpy).not.toHaveBeenCalled()
    expect(result.items).toEqual([cachedRow])
    expect(result.active).toEqual([])
  })

  it("Given cached rows missing schemaVersion (or with a different value), should delete the stale rows, recompute, and persist fresh rows stamped with the current schemaVersion", async () => {
    userGetUniqueSpy.mockResolvedValue(SAGAN_USER_PAYLOAD)
    const staleRow = {
      id: 'stale-row',
      userId: 'user-stale',
      moodEntryId: null,
      cadence: 'daily',
      source: 'canned',
      locale: 'en',
      title: '',
      body: 'A row written before schemaVersion existed.',
      contextJson: {
        templateId: 'current-moon-mood-aries',
        eventKey: 'current-moon-mood-aries',
        phase: null,
      },
      createdAt: new Date(),
    }
    insightFindActiveSinceSpy.mockResolvedValue([staleRow])
    selectActiveInsightsSpy.mockReturnValue([SAMPLE_ACTIVE_INSIGHT])

    const result = await new ComputeCurrentInsightsUseCase().execute('user-stale')

    expect(insightDeleteManySpy).toHaveBeenCalledTimes(1)
    const deleteArgs = insightDeleteManySpy.mock.calls[0]?.[0] as {
      where: {
        userId: string
        cadence: string
        source: string
        moodEntryId: null
        locale: string
        OR: Array<{ createdAt: { gte: Date } } | { civilDayKey: string }>
      }
    }
    expect(deleteArgs.where.userId).toBe('user-stale')
    expect(deleteArgs.where.cadence).toBe('daily')
    expect(deleteArgs.where.source).toBe('canned')
    expect(deleteArgs.where.moodEntryId).toBeNull()
    expect(deleteArgs.where.locale).toBe('en')
    const [byCreatedAt, byCivilDayKey] = deleteArgs.where.OR
    expect((byCreatedAt as { createdAt: { gte: Date } }).createdAt.gte).toBeInstanceOf(Date)
    expect((byCivilDayKey as { civilDayKey: string }).civilDayKey).toMatch(/^\d{4}-\d{2}-\d{2}$/)

    expect(selectActiveInsightsSpy).toHaveBeenCalledTimes(1)
    expect(insightCreateManySpy).toHaveBeenCalledTimes(1)
    const persistArgs = insightCreateManySpy.mock.calls[0]?.[0] as {
      data: Array<{
        contextJson: { schemaVersion: number; templateId: string }
      }>
    }
    expect(persistArgs.data[0]?.contextJson.schemaVersion).toBe(14)
    expect(persistArgs.data[0]?.contextJson.templateId).toBe('current-moon-mood-aries')

    expect(result.items).toHaveLength(1)
    expect(result.active).toHaveLength(1)
  })

  it("Given a recompute triggered while switching to a different locale, should scope the day-cache delete to that locale so the other locale's rows survive (ES↔EN cross-eviction fix)", async () => {
    userGetUniqueSpy.mockResolvedValue({ ...SAGAN_USER_PAYLOAD, language: 'es' })
    insightFindActiveSinceSpy.mockResolvedValue([])
    selectActiveInsightsSpy.mockReturnValue([SAMPLE_ACTIVE_INSIGHT])

    await new ComputeCurrentInsightsUseCase().execute('user-locale-switch')

    expect(insightDeleteManySpy).toHaveBeenCalledTimes(1)
    const deleteArgs = insightDeleteManySpy.mock.calls[0]?.[0] as {
      where: { locale: string }
    }
    expect(deleteArgs.where.locale).toBe('es')
  })

  it("Given a cache where one row has a stale schemaVersion and others match, should treat the whole batch as suspect and recompute", async () => {
    userGetUniqueSpy.mockResolvedValue(SAGAN_USER_PAYLOAD)
    const freshRow = {
      id: 'fresh-row',
      userId: 'user-mixed',
      moodEntryId: null,
      cadence: 'daily',
      source: 'canned',
      locale: 'en',
      title: '',
      body: 'Fresh body.',
      contextJson: {
        templateId: 'current-moon-mood-aries',
        eventKey: 'current-moon-mood-aries',
        phase: null,
        schemaVersion: 4,
      },
      createdAt: new Date(),
    }
    const staleRow = {
      ...freshRow,
      id: 'stale-row',
      contextJson: {
        templateId: 'transit-aspect-to-natal-venus-conjunct-sun',
        eventKey: 'transit-aspect-to-natal-venus-conjunct-sun',
        phase: 'exact',
      },
    }
    insightFindActiveSinceSpy.mockResolvedValue([freshRow, staleRow])
    selectActiveInsightsSpy.mockReturnValue([SAMPLE_ACTIVE_INSIGHT])

    await new ComputeCurrentInsightsUseCase().execute('user-mixed')

    expect(insightDeleteManySpy).toHaveBeenCalledTimes(1)
    expect(selectActiveInsightsSpy).toHaveBeenCalledTimes(1)
    expect(insightCreateManySpy).toHaveBeenCalledTimes(1)
  })

  it("Given no cached rows for today, should run the full compute path and persist the resolver's output", async () => {
    userGetUniqueSpy.mockResolvedValue(SAGAN_USER_PAYLOAD)
    insightFindActiveSinceSpy.mockResolvedValue([])
    selectActiveInsightsSpy.mockReturnValue([SAMPLE_ACTIVE_INSIGHT])

    const result = await new ComputeCurrentInsightsUseCase().execute('user-fresh')

    expect(insightFindActiveSinceSpy).toHaveBeenCalledTimes(1)
    expect(selectActiveInsightsSpy).toHaveBeenCalledTimes(1)
    expect(insightCreateManySpy).toHaveBeenCalledTimes(1)
    expect(insightDeleteManySpy).toHaveBeenCalledTimes(1)
    const persistArgs = insightCreateManySpy.mock.calls[0]?.[0] as {
      data: Array<{ contextJson: { schemaVersion: number } }>
    }
    expect(persistArgs.data[0]?.contextJson.schemaVersion).toBe(14)
    expect(result.items).toHaveLength(1)
    expect(result.active).toHaveLength(1)
  })

  it('Given today\'s rows exist under a different locale, should treat the cache as a miss, recompute, and persist a fresh row under the active locale', async () => {
    userGetUniqueSpy.mockResolvedValue({
      ...SAGAN_USER_PAYLOAD,
      language: 'en',
    })
    insightFindActiveSinceSpy.mockResolvedValue([])
    selectActiveInsightsSpy.mockReturnValue([SAMPLE_ACTIVE_INSIGHT])

    const result = await new ComputeCurrentInsightsUseCase().execute('user-locale-switch')

    expect(insightFindActiveSinceSpy).toHaveBeenCalledTimes(1)
    const findArgs = insightFindActiveSinceSpy.mock.calls[0] as [string, Date, string]
    expect(findArgs[0]).toBe('user-locale-switch')
    expect(findArgs[2]).toBe('en')
    expect(insightDeleteManySpy).toHaveBeenCalledTimes(1)
    expect(selectActiveInsightsSpy).toHaveBeenCalledTimes(1)
    expect(insightCreateManySpy).toHaveBeenCalledTimes(1)
    const persistArgs = insightCreateManySpy.mock.calls[0]?.[0] as {
      data: Array<{ locale: string }>
    }
    expect(persistArgs.data[0]?.locale).toBe('en')
    expect(result.items).toHaveLength(1)
    expect(result.active).toHaveLength(1)
  })

  it("Given a freshly-invalidated cache and a now-Full-tier chart, should call the resolver against the new chart and persist the resulting transit-aspect-to-natal row (BLK-1)", async () => {
    userGetUniqueSpy.mockResolvedValue(SAGAN_USER_PAYLOAD)
    insightFindActiveSinceSpy.mockResolvedValue([])

    const transitToNatal = {
      templateId: 'transit-aspect-to-natal-venus-conjunct-sun',
      phase: 'exact' as string | null,
      eventKey: 'transit-aspect-to-natal-venus-conjunct-sun',
      cadenceKey:
        'transit-aspect-to-natal-venus-conjunct-sun|transit-aspect-to-natal-venus-conjunct-sun|exact',
      copy: { title: '', body: 'Venus acaba de cruzar tu Sol.' },
      contextJson: {
        transitPlanet: 'venus',
        natalPlanet: 'sun',
        aspect: 'conjunction',
        separation: 0.4,
        tier: 'full',
      } as Record<string, unknown>,
      priority: 8,
      tier: 'free' as const,
    }
    selectActiveInsightsSpy.mockReturnValue([transitToNatal])

    const result = await new ComputeCurrentInsightsUseCase().execute('user-tier-up')

    expect(selectActiveInsightsSpy).toHaveBeenCalledTimes(1)
    const callArg = selectActiveInsightsSpy.mock.calls[0]?.[0] as {
      chart: { housesReliable: boolean; tier: string } | null
    }
    expect(callArg.chart).not.toBeNull()
    expect(callArg.chart?.tier).toBe('full')
    expect(callArg.chart?.housesReliable).toBe(true)

    expect(insightCreateManySpy).toHaveBeenCalledTimes(1)
    const persistArgs = insightCreateManySpy.mock.calls[0]?.[0] as {
      data: Array<{
        body: string
        contextJson: { templateId: string; eventKey: string; phase: string | null }
      }>
    }
    expect(persistArgs.data[0]?.body).toBe('Venus acaba de cruzar tu Sol.')
    expect(persistArgs.data[0]?.contextJson.templateId).toBe(
      'transit-aspect-to-natal-venus-conjunct-sun',
    )
    expect(persistArgs.data[0]?.contextJson.phase).toBe('exact')

    expect(result.items).toHaveLength(1)
    expect(result.active).toHaveLength(1)
  })

  it('Given cached rows whose signSig differs from the current sky (e.g. Moon ingressed mid-day), should treat the cache as a miss, sweep, recompute, and persist fresh rows under the new signSig', async () => {
    userGetUniqueSpy.mockResolvedValue(SAGAN_USER_PAYLOAD)
    getTransitSnapshotSpy.mockReturnValue(PINNED_TRANSIT_SNAPSHOT)
    const preIngressSignSig =
      'sun:Taurus|moon:Gemini|mercury:Aries|venus:Aries|mars:Aries'
    const cachedRow = {
      id: 'pre-ingress-row',
      userId: 'user-ingress',
      moodEntryId: null,
      cadence: 'daily',
      source: 'canned',
      locale: 'en',
      title: '',
      body: 'A Gemini Moon body persisted before today\'s lunar ingress.',
      contextJson: {
        templateId: 'current-moon-mood-gemini',
        eventKey: 'current-moon-mood-gemini@2026-04-15',
        phase: null,
        schemaVersion: 4,
        signSig: preIngressSignSig,
      },
      createdAt: new Date(),
    }
    insightFindActiveSinceSpy.mockResolvedValue([cachedRow])
    selectActiveInsightsSpy.mockReturnValue([SAMPLE_ACTIVE_INSIGHT])

    const result = await new ComputeCurrentInsightsUseCase().execute('user-ingress')

    expect(insightDeleteManySpy).toHaveBeenCalledTimes(1)
    expect(selectActiveInsightsSpy).toHaveBeenCalledTimes(1)
    const callArg = selectActiveInsightsSpy.mock.calls[0]?.[0] as {
      sky: { positions: { moon: { sign: string } } }
    }
    expect(callArg.sky.positions.moon.sign).toBe('Aries')
    expect(insightCreateManySpy).toHaveBeenCalledTimes(1)
    const persistArgs = insightCreateManySpy.mock.calls[0]?.[0] as {
      data: Array<{ contextJson: { schemaVersion: number; signSig: string } }>
    }
    expect(persistArgs.data[0]?.contextJson.schemaVersion).toBe(14)
    expect(persistArgs.data[0]?.contextJson.signSig).toBe(PINNED_SIGN_SIG)

    expect(result.items).toHaveLength(1)
    expect(result.active).toHaveLength(1)
  })

  it('Given a cached row at schemaVersion v3 (pre-fix), should invalidate it and persist a fresh row carrying signSig at the current schemaVersion', async () => {
    userGetUniqueSpy.mockResolvedValue(SAGAN_USER_PAYLOAD)
    getTransitSnapshotSpy.mockReturnValue(PINNED_TRANSIT_SNAPSHOT)
    const v3Row = {
      id: 'v3-row',
      userId: 'user-v3',
      moodEntryId: null,
      cadence: 'daily',
      source: 'canned',
      locale: 'en',
      title: '',
      body: 'A row written before signSig existed.',
      contextJson: {
        templateId: 'current-moon-mood-aries',
        eventKey: 'current-moon-mood-aries@2026-04-15',
        phase: null,
        schemaVersion: 3,
      },
      createdAt: new Date(),
    }
    insightFindActiveSinceSpy.mockResolvedValue([v3Row])
    selectActiveInsightsSpy.mockReturnValue([SAMPLE_ACTIVE_INSIGHT])

    await new ComputeCurrentInsightsUseCase().execute('user-v3')

    expect(insightDeleteManySpy).toHaveBeenCalledTimes(1)
    expect(selectActiveInsightsSpy).toHaveBeenCalledTimes(1)
    expect(insightCreateManySpy).toHaveBeenCalledTimes(1)
    const persistArgs = insightCreateManySpy.mock.calls[0]?.[0] as {
      data: Array<{ contextJson: { schemaVersion: number; signSig: string } }>
    }
    expect(persistArgs.data[0]?.contextJson.schemaVersion).toBe(14)
    expect(persistArgs.data[0]?.contextJson.signSig).toBe(PINNED_SIGN_SIG)
  })

  it('Given a cached row with schemaVersion=v4 but a different signSig, should invalidate and recompute', async () => {
    userGetUniqueSpy.mockResolvedValue(SAGAN_USER_PAYLOAD)
    getTransitSnapshotSpy.mockReturnValue(PINNED_TRANSIT_SNAPSHOT)
    const wrongSigRow = {
      id: 'wrong-sig-row',
      userId: 'user-wrong-sig',
      moodEntryId: null,
      cadence: 'daily',
      source: 'canned',
      locale: 'en',
      title: '',
      body: 'A v4 row with a sign tuple from before today\'s ingress.',
      contextJson: {
        templateId: 'current-moon-mood-pisces',
        eventKey: 'current-moon-mood-pisces@2026-04-15',
        phase: null,
        schemaVersion: 4,
        signSig:
          'sun:Taurus|moon:Pisces|mercury:Aries|venus:Aries|mars:Aries',
      },
      createdAt: new Date(),
    }
    insightFindActiveSinceSpy.mockResolvedValue([wrongSigRow])
    selectActiveInsightsSpy.mockReturnValue([SAMPLE_ACTIVE_INSIGHT])

    await new ComputeCurrentInsightsUseCase().execute('user-wrong-sig')

    expect(insightDeleteManySpy).toHaveBeenCalledTimes(1)
    expect(selectActiveInsightsSpy).toHaveBeenCalledTimes(1)
    expect(insightCreateManySpy).toHaveBeenCalledTimes(1)
  })

  it('Should pass `civilDayKey` to the resolver alongside real-now `now`, derived from the user\'s local civil-day-start (not UTC midnight)', async () => {
    userGetUniqueSpy.mockResolvedValue(SAGAN_USER_PAYLOAD)
    getTransitSnapshotSpy.mockReturnValue(PINNED_TRANSIT_SNAPSHOT)
    insightFindActiveSinceSpy.mockResolvedValue([])
    selectActiveInsightsSpy.mockReturnValue([])

    await new ComputeCurrentInsightsUseCase().execute('user-civil-key')

    const callArg = selectActiveInsightsSpy.mock.calls[0]?.[0] as {
      now: Date
      civilDayKey: string
    }
    expect(callArg.now).toBeInstanceOf(Date)
    expect(callArg.civilDayKey).toMatch(/^\d{4}-\d{2}-\d{2}$/)
  })
})

describe('[ComputeCurrentInsightsUseCase] tier-aware cache', () => {
  beforeEach(() => {
    userGetUniqueSpy.mockReset()
    insightCreateManySpy.mockClear()
    resetSkyCache()
    insightGetManySpy.mockReset().mockResolvedValue([])
    insightFindActiveSinceSpy.mockReset().mockResolvedValue([])
    insightDeleteManySpy.mockReset().mockResolvedValue({ count: 0 })
    selectActiveInsightsSpy.mockReset()
    getTransitSnapshotSpy.mockReset().mockReturnValue(null)
  })

  const SAGAN_BASE = {
    language: 'en',
    natalChart: SAGAN_CHART,
    birthDate: SAGAN.birthDate,
    birthTime: SAGAN.birthTime,
    birthPlace: SAGAN.birthPlace,
    birthPlaceLat: SAGAN.birthPlaceLat,
    birthPlaceLng: SAGAN.birthPlaceLng,
    locationLat: SAGAN.locationLat,
    locationLng: SAGAN.locationLng,
    astrologyEnabled: true,
  }

  const cannedRow = (resolverTier: string, overrides: Record<string, unknown> = {}) => ({
    id: `row-${resolverTier}`,
    userId: 'user-tier',
    moodEntryId: null,
    cadence: 'daily',
    source: 'canned',
    locale: 'en',
    title: '',
    body: `A ${resolverTier}-tier body persisted earlier today.`,
    contextJson: {
      templateId: 'current-moon-mood-aries',
      eventKey: 'current-moon-mood-aries',
      phase: null,
      schemaVersion: 14,
      signSig: PINNED_SIGN_SIG,
      resolverTier,
      astrologyEnabled: true,
    },
    createdAt: new Date(),
    ...overrides,
  })

  it("Given today's full-tier cached rows and a user whose isPremium just flipped to false, should treat them as stale, sweep only the current civil day, and recompute free-tier content", async () => {
    userGetUniqueSpy.mockResolvedValue({ ...SAGAN_BASE, isPremium: false })
    getTransitSnapshotSpy.mockReturnValue(PINNED_TRANSIT_SNAPSHOT)
    insightFindActiveSinceSpy.mockResolvedValue([cannedRow('full')])
    selectActiveInsightsSpy.mockReturnValue([SAMPLE_ACTIVE_INSIGHT])

    const result = await new ComputeCurrentInsightsUseCase().execute('user-tier')

    expect(selectActiveInsightsSpy).toHaveBeenCalledTimes(1)
    const callArg = selectActiveInsightsSpy.mock.calls[0]?.[0] as { tier: string }
    expect(callArg.tier).toBe('free')

    expect(insightDeleteManySpy).toHaveBeenCalledTimes(1)
    const deleteArgs = insightDeleteManySpy.mock.calls[0]?.[0] as {
      where: {
        userId: string
        cadence: string
        source: string
        moodEntryId: null
        OR: Array<{ createdAt: { gte: Date } } | { civilDayKey: string }>
      }
    }
    expect(deleteArgs.where.cadence).toBe('daily')
    expect(deleteArgs.where.source).toBe('canned')
    expect(deleteArgs.where.moodEntryId).toBeNull()
    const [byCreatedAt] = deleteArgs.where.OR
    expect((byCreatedAt as { createdAt: { gte: Date } }).createdAt.gte).toBeInstanceOf(Date)

    expect(insightCreateManySpy).toHaveBeenCalledTimes(1)
    const persistArgs = insightCreateManySpy.mock.calls[0]?.[0] as {
      data: Array<{ contextJson: { resolverTier: string } }>
    }
    expect(persistArgs.data[0]?.contextJson.resolverTier).toBe('free')
    expect(result.items).toHaveLength(1)
  })

  it("Given today's free-tier cached rows and a user whose isPremium just flipped to true, should treat them as stale and recompute full-tier depth the same civil day", async () => {
    userGetUniqueSpy.mockResolvedValue({ ...SAGAN_BASE, isPremium: true })
    getTransitSnapshotSpy.mockReturnValue(PINNED_TRANSIT_SNAPSHOT)
    insightFindActiveSinceSpy.mockResolvedValue([cannedRow('free')])
    selectActiveInsightsSpy.mockReturnValue([SAMPLE_ACTIVE_INSIGHT])

    const result = await new ComputeCurrentInsightsUseCase().execute('user-tier')

    expect(selectActiveInsightsSpy).toHaveBeenCalledTimes(1)
    const callArg = selectActiveInsightsSpy.mock.calls[0]?.[0] as { tier: string }
    expect(callArg.tier).toBe('full')
    expect(insightDeleteManySpy).toHaveBeenCalledTimes(1)
    expect(insightCreateManySpy).toHaveBeenCalledTimes(1)
    const persistArgs = insightCreateManySpy.mock.calls[0]?.[0] as {
      data: Array<{ contextJson: { resolverTier: string } }>
    }
    expect(persistArgs.data[0]?.contextJson.resolverTier).toBe('full')
    expect(result.items).toHaveLength(1)
  })

  it('Given today\'s cached rows whose resolverTier matches the current tier, should short-circuit without recompute or sweep', async () => {
    userGetUniqueSpy.mockResolvedValue({ ...SAGAN_BASE, isPremium: true })
    getTransitSnapshotSpy.mockReturnValue(PINNED_TRANSIT_SNAPSHOT)
    const cached = cannedRow('full')
    insightFindActiveSinceSpy.mockResolvedValue([cached])

    const result = await new ComputeCurrentInsightsUseCase().execute('user-tier')

    expect(selectActiveInsightsSpy).not.toHaveBeenCalled()
    expect(insightDeleteManySpy).not.toHaveBeenCalled()
    expect(insightCreateManySpy).not.toHaveBeenCalled()
    expect(result.items).toEqual([cached])
  })

  it('Given a tier flip, the current-day sweep must not widen beyond canned daily rows of the current civil day (history is preserved)', async () => {
    userGetUniqueSpy.mockResolvedValue({ ...SAGAN_BASE, isPremium: false })
    getTransitSnapshotSpy.mockReturnValue(PINNED_TRANSIT_SNAPSHOT)
    insightFindActiveSinceSpy.mockResolvedValue([cannedRow('full')])
    selectActiveInsightsSpy.mockReturnValue([SAMPLE_ACTIVE_INSIGHT])

    await new ComputeCurrentInsightsUseCase().execute('user-tier')

    const deleteArgs = insightDeleteManySpy.mock.calls[0]?.[0] as {
      where: Record<string, unknown>
    }
    expect(Object.keys(deleteArgs.where).sort()).toEqual(
      ['OR', 'cadence', 'locale', 'moodEntryId', 'source', 'userId'].sort(),
    )
    expect(deleteArgs.where.cadence).toBe('daily')
    expect(deleteArgs.where.source).toBe('canned')
    expect(deleteArgs.where.moodEntryId).toBeNull()
  })

  it('Given a pre-existing row stamped with today\'s civilDayKey but a createdAt before civilDayStart (tz edge / zombie writer), the sweep should still delete it before insert so the create batch cannot unique-conflict', async () => {
    userGetUniqueSpy.mockResolvedValue(SAGAN_BASE)
    getTransitSnapshotSpy.mockReturnValue(PINNED_TRANSIT_SNAPSHOT)
    insightFindActiveSinceSpy.mockResolvedValue([])
    selectActiveInsightsSpy.mockReturnValue([SAMPLE_ACTIVE_INSIGHT])

    await new ComputeCurrentInsightsUseCase().execute('user-zombie-row')

    expect(insightDeleteManySpy).toHaveBeenCalledTimes(1)
    const deleteArgs = insightDeleteManySpy.mock.calls[0]?.[0] as {
      where: { OR: Array<{ createdAt: { gte: Date } } | { civilDayKey: string }> }
    }
    const civilDayKeyClause = deleteArgs.where.OR.find(
      (clause): clause is { civilDayKey: string } => 'civilDayKey' in clause,
    )
    expect(civilDayKeyClause?.civilDayKey).toMatch(/^\d{4}-\d{2}-\d{2}$/)

    expect(insightDeleteManySpy.mock.invocationCallOrder[0]).toBeLessThan(
      insightCreateManySpy.mock.invocationCallOrder[0]!,
    )
  })
})

describe('[ComputeCurrentInsightsUseCase] lunation peak precision', () => {
  beforeEach(() => {
    userGetUniqueSpy.mockReset()
    insightCreateManySpy.mockClear()
    resetSkyCache()
    insightGetManySpy.mockReset().mockResolvedValue([])
    insightFindActiveSinceSpy.mockReset().mockResolvedValue([])
    insightDeleteManySpy.mockReset().mockResolvedValue({ count: 0 })
    selectActiveInsightsSpy.mockReset()
    getTransitSnapshotSpy.mockReset().mockReturnValue(null)
  })

  afterEach(() => {
    vi.useRealTimers()
  })

  it('Given a user whose local civil day contains a known new moon, should stamp lunation.dateUTC within 30 minutes of the published peak', async () => {
    vi.useFakeTimers()
    vi.setSystemTime(new Date('2024-01-11T10:00:00Z'))

    userGetUniqueSpy.mockResolvedValue({
      language: 'en',
      natalChart: SAGAN_CHART,
      birthDate: SAGAN.birthDate,
      birthTime: SAGAN.birthTime,
      birthPlace: SAGAN.birthPlace,
      birthPlaceLat: SAGAN.birthPlaceLat,
      birthPlaceLng: SAGAN.birthPlaceLng,
      locationLat: 40.4168,
      locationLng: -3.7038,
      astrologyEnabled: true,
    })
    selectActiveInsightsSpy.mockReturnValue([])

    await new ComputeCurrentInsightsUseCase().execute('user-lunation')

    const callArg = selectActiveInsightsSpy.mock.calls[0]?.[0] as {
      lunation?: { event: string; dateUTC: string; deixis?: string } | null
    }
    expect(callArg.lunation).toBeDefined()
    expect(callArg.lunation?.event).toBe('new-moon')
    expect(callArg.lunation?.deixis).toBe('exact-day')

    const peakISO = callArg.lunation?.dateUTC as string
    const peak = new Date(peakISO)
    const expected = new Date('2024-01-11T11:57:00Z')
    const driftMinutes = Math.abs(peak.getTime() - expected.getTime()) / (60 * 1000)
    expect(driftMinutes).toBeLessThanOrEqual(30)
  })

  it('Given a user whose local civil day is two days past the lunation, should stamp deixis "window" (Ruling 5) while still resolving the same peak instant', async () => {
    vi.useFakeTimers()
    vi.setSystemTime(new Date('2024-01-13T10:00:00Z'))

    userGetUniqueSpy.mockResolvedValue({
      language: 'en',
      natalChart: SAGAN_CHART,
      birthDate: SAGAN.birthDate,
      birthTime: SAGAN.birthTime,
      birthPlace: SAGAN.birthPlace,
      birthPlaceLat: SAGAN.birthPlaceLat,
      birthPlaceLng: SAGAN.birthPlaceLng,
      locationLat: 40.4168,
      locationLng: -3.7038,
      astrologyEnabled: true,
    })
    selectActiveInsightsSpy.mockReturnValue([])

    await new ComputeCurrentInsightsUseCase().execute('user-lunation-window')

    const callArg = selectActiveInsightsSpy.mock.calls[0]?.[0] as {
      lunation?: { event: string; dateUTC: string; deixis?: string } | null
    }
    expect(callArg.lunation).toBeDefined()
    expect(callArg.lunation?.deixis).toBe('window')

    const peakISO = callArg.lunation?.dateUTC as string
    const peak = new Date(peakISO)
    const expected = new Date('2024-01-11T11:57:00Z')
    const driftMinutes = Math.abs(peak.getTime() - expected.getTime()) / (60 * 1000)
    expect(driftMinutes).toBeLessThanOrEqual(30)
  })
})

describe('[ComputeCurrentInsightsUseCase] concurrency (Phase 2)', () => {
  beforeEach(() => {
    userGetUniqueSpy.mockReset()
    insightCreateManySpy.mockClear()
    resetSkyCache()
    insightGetManySpy.mockReset().mockResolvedValue([])
    insightFindActiveSinceSpy.mockReset().mockResolvedValue([])
    insightDeleteManySpy.mockReset().mockResolvedValue({ count: 0 })
    selectActiveInsightsSpy.mockReset()
    getTransitSnapshotSpy.mockReset().mockReturnValue(null)
  })

  const USER_PAYLOAD = {
    language: 'en',
    natalChart: SAGAN_CHART,
    birthDate: SAGAN.birthDate,
    birthTime: SAGAN.birthTime,
    birthPlace: SAGAN.birthPlace,
    birthPlaceLat: SAGAN.birthPlaceLat,
    birthPlaceLng: SAGAN.birthPlaceLng,
    locationLat: SAGAN.locationLat,
    locationLng: SAGAN.locationLng,
    isPremium: true,
    astrologyEnabled: true,
  }

  it('Given two concurrent executes for the same user + locale on a cache miss, should share one recompute and one insert (single flight)', async () => {
    userGetUniqueSpy.mockResolvedValue(USER_PAYLOAD)
    selectActiveInsightsSpy.mockReturnValue([SAMPLE_ACTIVE_INSIGHT])

    const [first, second] = await Promise.all([
      new ComputeCurrentInsightsUseCase().execute('user-single-flight'),
      new ComputeCurrentInsightsUseCase().execute('user-single-flight'),
    ])

    expect(selectActiveInsightsSpy).toHaveBeenCalledTimes(1)
    expect(insightCreateManySpy).toHaveBeenCalledTimes(1)
    expect(insightDeleteManySpy).toHaveBeenCalledTimes(1)
    expect(first.items).toEqual(second.items)
    expect(first.items).toHaveLength(1)
  })

  it('Given two concurrent executes where the tier flips between reads (webhook race), should not coalesce across tiers — each tier runs its own flight', async () => {
    userGetUniqueSpy
      .mockResolvedValueOnce(USER_PAYLOAD)
      .mockResolvedValueOnce({ ...USER_PAYLOAD, isPremium: false })
    selectActiveInsightsSpy.mockReturnValue([SAMPLE_ACTIVE_INSIGHT])

    await Promise.all([
      new ComputeCurrentInsightsUseCase().execute('user-tier-race'),
      new ComputeCurrentInsightsUseCase().execute('user-tier-race'),
    ])

    expect(selectActiveInsightsSpy).toHaveBeenCalledTimes(2)
    const tiers = selectActiveInsightsSpy.mock.calls
      .map((call) => (call[0] as { tier: string }).tier)
      .sort()
    expect(tiers).toEqual(['free', 'full'])
  })

  it('Given sequential executes on cache misses, should recompute each time (flight entry removed on settle)', async () => {
    userGetUniqueSpy.mockResolvedValue(USER_PAYLOAD)
    selectActiveInsightsSpy.mockReturnValue([SAMPLE_ACTIVE_INSIGHT])

    await new ComputeCurrentInsightsUseCase().execute('user-sequential')
    await new ComputeCurrentInsightsUseCase().execute('user-sequential')

    expect(selectActiveInsightsSpy).toHaveBeenCalledTimes(2)
    expect(insightCreateManySpy).toHaveBeenCalledTimes(2)
  })

  it("Given a unique-constraint violation during the batched insert, should return the concurrent winner's rows instead of failing", async () => {
    userGetUniqueSpy.mockResolvedValue(USER_PAYLOAD)
    selectActiveInsightsSpy.mockReturnValue([SAMPLE_ACTIVE_INSIGHT])
    insightCreateManySpy.mockImplementationOnce(async () => {
      throw new Prisma.PrismaClientKnownRequestError('Unique constraint failed', {
        code: 'P2002',
        clientVersion: '5.22.0',
      })
    })
    const winnerRow = {
      id: 'winner-row',
      userId: 'user-race',
      moodEntryId: null,
      cadence: 'daily',
      source: 'canned',
      locale: 'en',
      title: '',
      body: 'The concurrent winner wrote this.',
      contextJson: {
        templateId: 'current-moon-mood-aries',
        eventKey: 'current-moon-mood-aries',
        phase: null,
        schemaVersion: 14,
        signSig: PINNED_SIGN_SIG,
      },
      createdAt: new Date(),
    }
    insightFindActiveSinceSpy
      .mockResolvedValueOnce([])
      .mockResolvedValueOnce([winnerRow])

    const result = await new ComputeCurrentInsightsUseCase().execute('user-race')

    expect(insightFindActiveSinceSpy).toHaveBeenCalledTimes(2)
    expect(result.items).toEqual([winnerRow])
    expect(result.active).toEqual([])
  })

  it('Given a non-unique-constraint insert error, should rethrow it', async () => {
    userGetUniqueSpy.mockResolvedValue(USER_PAYLOAD)
    selectActiveInsightsSpy.mockReturnValue([SAMPLE_ACTIVE_INSIGHT])
    insightCreateManySpy.mockImplementationOnce(async () => {
      throw new Error('connection reset')
    })

    await expect(
      new ComputeCurrentInsightsUseCase().execute('user-hard-fail'),
    ).rejects.toThrow('connection reset')
  })
})

describe('[ComputeCurrentInsightsUseCase] computeTransient (glimpse — no cache write)', () => {
  beforeEach(() => {
    userGetUniqueSpy.mockReset()
    insightCreateManySpy.mockClear()
    resetSkyCache()
    insightGetManySpy.mockReset().mockResolvedValue([])
    insightFindActiveSinceSpy.mockReset().mockResolvedValue([])
    insightDeleteManySpy.mockReset().mockResolvedValue({ count: 0 })
    selectActiveInsightsSpy.mockReset()
    getTransitSnapshotSpy.mockReset().mockReturnValue(null)
  })

  const FREE_USER_PAYLOAD = {
    language: 'en',
    natalChart: SAGAN_CHART,
    birthDate: SAGAN.birthDate,
    birthTime: SAGAN.birthTime,
    birthPlace: SAGAN.birthPlace,
    birthPlaceLat: SAGAN.birthPlaceLat,
    birthPlaceLng: SAGAN.birthPlaceLng,
    locationLat: SAGAN.locationLat,
    locationLng: SAGAN.locationLng,
    isPremium: false,
    astrologyEnabled: true,
  }

  it.each([
    ['the astrology layer is off', { astrologyEnabled: false }],
    ['birth data is incomplete', { birthTime: null }],
  ])('Given %s, a direct computeTransient call should return no astrology without running the selector', async (_reason, override) => {
    userGetUniqueSpy.mockResolvedValue({ ...FREE_USER_PAYLOAD, ...override })
    getTransitSnapshotSpy.mockReturnValue(PINNED_TRANSIT_SNAPSHOT)
    selectActiveInsightsSpy.mockReturnValue([SAMPLE_ACTIVE_INSIGHT])

    const result = await new ComputeCurrentInsightsUseCase().computeTransient(
      'user-layer-off',
      'en',
      'full',
    )

    expect(result).toEqual({ items: [], active: [] })
    expect(selectActiveInsightsSpy).not.toHaveBeenCalled()
    expect(insightCreateManySpy).not.toHaveBeenCalled()
    expect(insightFindActiveSinceSpy).not.toHaveBeenCalled()
  })

  it('Given a free user, computeTransient at full tier should resolve full-tier content and NEVER write, delete, or read the day cache (no premium rows leak)', async () => {
    userGetUniqueSpy.mockResolvedValue(FREE_USER_PAYLOAD)
    getTransitSnapshotSpy.mockReturnValue(PINNED_TRANSIT_SNAPSHOT)
    selectActiveInsightsSpy.mockReturnValue([SAMPLE_ACTIVE_INSIGHT])

    const { items, active } = await new ComputeCurrentInsightsUseCase().computeTransient(
      'user-glimpse',
      'en',
      'full',
    )

    const callArg = selectActiveInsightsSpy.mock.calls[0]?.[0] as { tier: string }
    expect(callArg.tier).toBe('full')

    expect(insightCreateManySpy).not.toHaveBeenCalled()
    expect(insightDeleteManySpy).not.toHaveBeenCalled()
    expect(insightFindActiveSinceSpy).not.toHaveBeenCalled()

    expect(active).toHaveLength(1)
    expect(items).toHaveLength(1)
    expect(items[0]?.contextJson?.templateId).toBe('current-moon-mood-aries')
  })

  it('Given a free user, a normal execute after a transient glimpse should still resolve free-tier content (the glimpse left no trace)', async () => {
    userGetUniqueSpy.mockResolvedValue(FREE_USER_PAYLOAD)
    getTransitSnapshotSpy.mockReturnValue(PINNED_TRANSIT_SNAPSHOT)
    selectActiveInsightsSpy.mockReturnValue([SAMPLE_ACTIVE_INSIGHT])

    const useCase = new ComputeCurrentInsightsUseCase()
    await useCase.computeTransient('user-glimpse', 'en', 'full')
    await useCase.execute('user-glimpse', 'en')

    const executeCallArg = selectActiveInsightsSpy.mock.calls.at(-1)?.[0] as {
      tier: string
    }
    expect(executeCallArg.tier).toBe('free')
    const persistArgs = insightCreateManySpy.mock.calls.at(-1)?.[0] as {
      data: Array<{ contextJson: { resolverTier: string } }>
    }
    expect(persistArgs.data[0]?.contextJson.resolverTier).toBe('free')
  })
})

describe('[ComputeCurrentInsightsUseCase] title tripwire (observability, no behavior change)', () => {
  beforeEach(() => {
    userGetUniqueSpy.mockReset()
    insightCreateManySpy.mockClear()
    resetSkyCache()
    insightGetManySpy.mockReset().mockResolvedValue([])
    insightFindActiveSinceSpy.mockReset().mockResolvedValue([])
    insightDeleteManySpy.mockReset().mockResolvedValue({ count: 0 })
    selectActiveInsightsSpy.mockReset()
    getTransitSnapshotSpy.mockReset().mockReturnValue(null)
  })

  const TRIPWIRE_USER_PAYLOAD = {
    language: 'en',
    natalChart: SAGAN_CHART,
    birthDate: SAGAN.birthDate,
    birthTime: SAGAN.birthTime,
    birthPlace: SAGAN.birthPlace,
    birthPlaceLat: SAGAN.birthPlaceLat,
    birthPlaceLng: SAGAN.birthPlaceLng,
    locationLat: SAGAN.locationLat,
    locationLng: SAGAN.locationLng,
    isPremium: true,
    astrologyEnabled: true,
  }

  const BROKEN_ACTIVE_INSIGHT = {
    ...SAMPLE_ACTIVE_INSIGHT,
    copy: { title: 'El Sol está en', body: 'Aries Moon body text.' },
  }

  it('Given recompute() composes an active insight whose title ends in the bare verb, should log the composed tripwire and still persist the row unmutated', async () => {
    const consoleErrorSpy = vi.spyOn(console, 'error').mockImplementation(() => {})
    userGetUniqueSpy.mockResolvedValue(TRIPWIRE_USER_PAYLOAD)
    getTransitSnapshotSpy.mockReturnValue(PINNED_TRANSIT_SNAPSHOT)
    selectActiveInsightsSpy.mockReturnValue([BROKEN_ACTIVE_INSIGHT])

    const result = await new ComputeCurrentInsightsUseCase().execute('user-tripwire')

    expect(consoleErrorSpy).toHaveBeenCalledWith(
      '[insight-title-tripwire] composed',
      expect.objectContaining({
        templateId: 'current-moon-mood-aries',
      }),
    )
    expect(result.items[0]?.title).toBe('El Sol está en')

    consoleErrorSpy.mockRestore()
  })

  it('Given computeTransient() composes an active insight whose title ends in the bare verb, should log the composed tripwire', async () => {
    const consoleErrorSpy = vi.spyOn(console, 'error').mockImplementation(() => {})
    userGetUniqueSpy.mockResolvedValue(TRIPWIRE_USER_PAYLOAD)
    getTransitSnapshotSpy.mockReturnValue(PINNED_TRANSIT_SNAPSHOT)
    selectActiveInsightsSpy.mockReturnValue([BROKEN_ACTIVE_INSIGHT])

    await new ComputeCurrentInsightsUseCase().computeTransient('user-tripwire', 'en', 'full')

    expect(consoleErrorSpy).toHaveBeenCalledWith(
      '[insight-title-tripwire] composed',
      expect.objectContaining({
        templateId: 'current-moon-mood-aries',
      }),
    )

    consoleErrorSpy.mockRestore()
  })

  it('Given a healthy active insight, should not fire the composed tripwire', async () => {
    const consoleErrorSpy = vi.spyOn(console, 'error').mockImplementation(() => {})
    userGetUniqueSpy.mockResolvedValue(TRIPWIRE_USER_PAYLOAD)
    getTransitSnapshotSpy.mockReturnValue(PINNED_TRANSIT_SNAPSHOT)
    selectActiveInsightsSpy.mockReturnValue([SAMPLE_ACTIVE_INSIGHT])

    await new ComputeCurrentInsightsUseCase().execute('user-healthy')

    expect(consoleErrorSpy).not.toHaveBeenCalledWith(
      '[insight-title-tripwire] composed',
      expect.anything(),
    )

    consoleErrorSpy.mockRestore()
  })
})

describe('[ComputeCurrentInsightsUseCase] glimpse cooldown seeding (astrologer ruling 2026-07-06)', () => {
  beforeEach(() => {
    userGetUniqueSpy.mockReset()
    insightCreateManySpy.mockClear()
    resetSkyCache()
    insightGetManySpy.mockReset().mockResolvedValue([])
    insightFindActiveSinceSpy.mockReset().mockResolvedValue([])
    insightDeleteManySpy.mockReset().mockResolvedValue({ count: 0 })
    glimpseEventGetManySpy.mockReset().mockResolvedValue([])
    selectActiveInsightsSpy.mockReset()
    getTransitSnapshotSpy.mockReset().mockReturnValue(null)
  })

  const userPayload = (isPremium: boolean) => ({
    language: 'en',
    natalChart: SAGAN_CHART,
    birthDate: SAGAN.birthDate,
    birthTime: SAGAN.birthTime,
    birthPlace: SAGAN.birthPlace,
    birthPlaceLat: SAGAN.birthPlaceLat,
    birthPlaceLng: SAGAN.birthPlaceLng,
    locationLat: SAGAN.locationLat,
    locationLng: SAGAN.locationLng,
    isPremium,
    astrologyEnabled: true,
  })

  const glimpsedNatalTuple = {
    eventKey: 'transit-aspect-mars-moon-conjunction',
    templateId: 'transit-aspect-mars-moon-conjunction',
    phase: 'applying',
  }

  it('Given GlimpseEvent rows from the last 14 days carrying shownItemsJson, a premium compute should union their tuples into recentSurfaces with at = shownAt', async () => {
    userGetUniqueSpy.mockResolvedValue(userPayload(true))
    getTransitSnapshotSpy.mockReturnValue(PINNED_TRANSIT_SNAPSHOT)
    selectActiveInsightsSpy.mockReturnValue([])
    const glimpseShownAt = new Date('2026-04-12T09:00:00Z')
    glimpseEventGetManySpy.mockResolvedValue([
      {
        id: 'g1',
        userId: 'user-glimpsed',
        surface: 'horoscope',
        shownAt: glimpseShownAt,
        shownItemsJson: [glimpsedNatalTuple],
      },
      {
        id: 'g2-provisional',
        userId: 'user-glimpsed',
        surface: 'horoscope',
        shownAt: new Date('2026-04-13T09:00:00Z'),
        shownItemsJson: null,
      },
      {
        id: 'g3-malformed',
        userId: 'user-glimpsed',
        surface: 'horoscope',
        shownAt: new Date('2026-04-14T09:00:00Z'),
        shownItemsJson: [{ bad: true }, 'nonsense', null],
      },
    ])
    insightGetManySpy.mockResolvedValue([
      {
        contextJson: {
          eventKey: 'current-moon-mood-aries',
          templateId: 'current-moon-mood-aries',
          phase: null,
        },
        createdAt: new Date('2026-04-10T00:00:00Z'),
      },
    ])

    await new ComputeCurrentInsightsUseCase().execute('user-glimpsed', 'en')

    const queryArg = glimpseEventGetManySpy.mock.calls[0]?.[0] as {
      where: { userId: string; shownAt: { gte: Date } }
    }
    expect(queryArg.where.userId).toBe('user-glimpsed')
    const windowMs = Date.now() - queryArg.where.shownAt.gte.getTime()
    expect(windowMs).toBeGreaterThan(13.9 * 24 * 60 * 60 * 1000)
    expect(windowMs).toBeLessThan(14.1 * 24 * 60 * 60 * 1000)

    const callArg = selectActiveInsightsSpy.mock.calls[0]?.[0] as {
      recentSurfaces: {
        eventKey: string
        templateId: string
        phase: string | null
        at: Date
      }[]
    }
    expect(callArg.recentSurfaces).toHaveLength(2)
    expect(callArg.recentSurfaces[0]?.eventKey).toBe('current-moon-mood-aries')
    expect(callArg.recentSurfaces[1]).toEqual({
      ...glimpsedNatalTuple,
      at: glimpseShownAt,
    })
  })

  it('Given a glimpsed natal tuple in the ledger, the real cooldown should suppress the identical copy variant while a different phase of the same event still surfaces', async () => {
    const { isInCooldown } = await vi.importActual<
      typeof import('@tides/insights')
    >('@tides/insights')
    userGetUniqueSpy.mockResolvedValue(userPayload(true))
    getTransitSnapshotSpy.mockReturnValue(PINNED_TRANSIT_SNAPSHOT)
    glimpseEventGetManySpy.mockResolvedValue([
      {
        id: 'g1',
        userId: 'user-glimpsed',
        surface: 'horoscope',
        shownAt: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000),
        shownItemsJson: [glimpsedNatalTuple],
      },
    ])
    const identicalVariant = {
      ...SAMPLE_ACTIVE_INSIGHT,
      templateId: glimpsedNatalTuple.templateId,
      eventKey: glimpsedNatalTuple.eventKey,
      phase: 'applying',
    }
    const separatingVariant = {
      ...SAMPLE_ACTIVE_INSIGHT,
      templateId: glimpsedNatalTuple.templateId,
      eventKey: glimpsedNatalTuple.eventKey,
      phase: 'separating',
    }
    selectActiveInsightsSpy.mockImplementation(
      (input: {
        now: Date
        recentSurfaces?: {
          eventKey: string
          templateId: string
          phase: string | null
          at: Date
        }[]
      }) =>
        [identicalVariant, separatingVariant].filter(
          (candidate) =>
            !isInCooldown(candidate, input.now, input.recentSurfaces ?? []),
        ),
    )

    await new ComputeCurrentInsightsUseCase().execute('user-glimpsed', 'en')

    const persistArgs = insightCreateManySpy.mock.calls.at(-1)?.[0] as {
      data: Array<{ contextJson: { phase?: string } }>
    }
    expect(persistArgs.data).toHaveLength(1)
    expect(persistArgs.data[0]?.contextJson.phase).toBe('separating')
  })

  it('Given a glimpsed natal tuple, the free feed should persist its own selector output untouched (natal tuples never collide with free candidates)', async () => {
    userGetUniqueSpy.mockResolvedValue(userPayload(false))
    getTransitSnapshotSpy.mockReturnValue(PINNED_TRANSIT_SNAPSHOT)
    glimpseEventGetManySpy.mockResolvedValue([
      {
        id: 'g1',
        userId: 'user-free',
        surface: 'horoscope',
        shownAt: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000),
        shownItemsJson: [glimpsedNatalTuple],
      },
    ])
    selectActiveInsightsSpy.mockReturnValue([SAMPLE_ACTIVE_INSIGHT])

    await new ComputeCurrentInsightsUseCase().execute('user-free', 'en')

    const callArg = selectActiveInsightsSpy.mock.calls[0]?.[0] as {
      tier: string
      recentSurfaces: { eventKey: string }[]
    }
    expect(callArg.tier).toBe('free')
    expect(callArg.recentSurfaces.map((r) => r.eventKey)).toContain(
      glimpsedNatalTuple.eventKey,
    )
    const persistArgs = insightCreateManySpy.mock.calls.at(-1)?.[0] as {
      data: Array<{ templateId: string }>
    }
    expect(persistArgs.data).toHaveLength(1)
    expect(persistArgs.data[0]?.templateId).toBe('current-moon-mood-aries')
  })

  it('Glimpse tuples are never persisted into the Insight table — persisted rows come only from selector output', async () => {
    userGetUniqueSpy.mockResolvedValue(userPayload(true))
    getTransitSnapshotSpy.mockReturnValue(PINNED_TRANSIT_SNAPSHOT)
    glimpseEventGetManySpy.mockResolvedValue([
      {
        id: 'g1',
        userId: 'user-glimpsed',
        surface: 'horoscope',
        shownAt: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000),
        shownItemsJson: [glimpsedNatalTuple],
      },
    ])
    selectActiveInsightsSpy.mockReturnValue([SAMPLE_ACTIVE_INSIGHT])

    await new ComputeCurrentInsightsUseCase().execute('user-glimpsed', 'en')

    const persistArgs = insightCreateManySpy.mock.calls.at(-1)?.[0] as {
      data: Array<{ templateId: string }>
    }
    expect(persistArgs.data.map((row) => row.templateId)).toEqual([
      'current-moon-mood-aries',
    ])
  })
})

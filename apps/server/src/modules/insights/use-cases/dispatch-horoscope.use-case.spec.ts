import { describe, it, expect, vi, beforeEach } from 'vitest'
import type { FastifyBaseLogger } from 'fastify'
import { FormatRegistry } from '@sinclair/typebox'
import type { InsightItem as PrismaInsightItem } from '@prisma/client'
import { RateLimitedError } from '../../../services/ai/errors'

const ISO_DATE_TIME = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(\.\d+)?(Z|[+-]\d{2}:\d{2})$/
FormatRegistry.Set('date-time', (value) => ISO_DATE_TIME.test(value))

const getUniqueMock = vi.fn()
const getOneMock = vi.fn()
const createMock = vi.fn()
const updateMock = vi.fn()
const getHoroscopeMock = vi.fn()
const buildWeeklyDigestMock = vi.fn()
const buildCannedHoroscopeFallbackMock = vi.fn()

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

vi.mock('../../../services/ai/get-horoscope', () => ({
  getHoroscope: getHoroscopeMock,
}))

vi.mock('../../../services/ai/canned-horoscope-fallback', () => ({
  buildCannedHoroscopeFallback: buildCannedHoroscopeFallbackMock,
}))

vi.mock('@tides/insights', () => ({
  buildWeeklyDigest: buildWeeklyDigestMock,
}))

const { DispatchHoroscopeUseCase } = await import('./dispatch-horoscope.use-case')

const premiumUser = (overrides: Record<string, unknown> = {}): Record<string, unknown> => ({
  language: 'es',
  isPremium: true,
  natalChart: null,
  birthDate: new Date('1990-01-01T00:00:00.000Z'),
  birthTime: '12:00',
  birthPlace: 'Barcelona, Spain',
  birthPlaceLat: 41.38,
  birthPlaceLng: 2.17,
  locationLat: null,
  locationLng: null,
  astrologyEnabled: true,
  ...overrides,
})

const validDigest = (): Record<string, unknown> => ({
  tier: 'full',
  weekStart: '2026-07-06T00:00:00.000Z',
  weekEnd: '2026-07-13T00:00:00.000Z',
  sunSeason: { sign: 'Cancer' },
  transits: [
    {
      transitPlanet: 'venus',
      natalTarget: { kind: 'planet', key: 'moon' },
      aspectType: 'trine',
      phase: 'applying',
      peaksThisWeek: true,
      exactDate: '2026-07-09T12:00:00.000Z',
      tightness: 0.5,
      house: 5,
      themeToken: 'softening-feeling',
    },
  ],
  lunation: {
    kind: 'new',
    isEclipse: false,
    sign: 'Cancer',
    exactDate: '2026-07-08T00:00:00.000Z',
    isHeadline: false,
  },
  mercuryStation: null,
  cuspUncertainBodies: [],
})

const rowFromCreate = (data: Record<string, unknown>): PrismaInsightItem => ({
  id: 'horo-1',
  userId: 'user-1',
  moodEntryId: null,
  cadence: (data['cadence'] as string) ?? 'horoscope',
  source: (data['source'] as string) ?? 'ai',
  locale: (data['locale'] as string) ?? 'es',
  title: (data['title'] as string) ?? 'T',
  body: (data['body'] as string) ?? 'B',
  contextJson: (data['contextJson'] as PrismaInsightItem['contextJson']) ?? null,
  readingJson: null,
  weeklyWindowKey: (data['weeklyWindowKey'] as string | null) ?? null,
  civilDayKey: null,
  templateId: null,
  createdAt: new Date('2026-07-06T05:00:00.000Z'),
})

describe('[DispatchHoroscopeUseCase]', () => {
  beforeEach(() => {
    getUniqueMock.mockReset()
    getOneMock.mockReset()
    createMock.mockReset()
    updateMock.mockReset()
    getHoroscopeMock.mockReset()
    buildWeeklyDigestMock.mockReset()
    buildCannedHoroscopeFallbackMock.mockReset()
    createMock.mockImplementation(async ({ data }) => rowFromCreate(data))
    updateMock.mockImplementation(async ({ where, data }) => ({
      ...rowFromCreate(data),
      id: (where as { id: string }).id,
      weeklyWindowKey: '2026-W28|es',
    }))
    getHoroscopeMock.mockResolvedValue({ title: 'Semana', body: 'Cuerpo', source: 'ai' })
    buildCannedHoroscopeFallbackMock.mockReturnValue({ title: 'Canned', body: 'Collective' })
  })

  it('Given a non-premium user, should return null and never spend an OpenAI call or persist', async () => {
    getUniqueMock.mockResolvedValue(premiumUser({ isPremium: false }))

    const result = await new DispatchHoroscopeUseCase().execute('user-1', validDigest())

    expect(result).toBeNull()
    expect(getHoroscopeMock).not.toHaveBeenCalled()
    expect(createMock).not.toHaveBeenCalled()
  })

  it('Given a premium user with the astrology layer off, should return null and never spend an OpenAI call or persist', async () => {
    getUniqueMock.mockResolvedValue(premiumUser({ astrologyEnabled: false }))

    const result = await new DispatchHoroscopeUseCase().execute('user-1', validDigest())

    expect(result).toBeNull()
    expect(getHoroscopeMock).not.toHaveBeenCalled()
    expect(createMock).not.toHaveBeenCalled()
  })

  it('Given a premium astrology user on a client that does not declare astrology, should return null without reading the user, composing or persisting', async () => {
    getUniqueMock.mockResolvedValue(premiumUser())
    getOneMock.mockResolvedValue(null)

    const result = await new DispatchHoroscopeUseCase().execute(
      'user-1',
      validDigest(),
      undefined,
      undefined,
      false,
    )

    expect(result).toBeNull()
    expect(getUniqueMock).not.toHaveBeenCalled()
    expect(getOneMock).not.toHaveBeenCalled()
    expect(getHoroscopeMock).not.toHaveBeenCalled()
    expect(createMock).not.toHaveBeenCalled()
  })

  it('Given an existing horoscope for the current week, should return it idempotently without regenerating', async () => {
    getUniqueMock.mockResolvedValue(premiumUser())
    getOneMock.mockResolvedValue(
      rowFromCreate({ cadence: 'horoscope', source: 'ai', locale: 'es', contextJson: validDigest() }),
    )

    const result = await new DispatchHoroscopeUseCase().execute('user-1', validDigest())

    expect(result).not.toBeNull()
    expect(result?.cadence).toBe('horoscope')
    expect(getHoroscopeMock).not.toHaveBeenCalled()
    expect(createMock).not.toHaveBeenCalled()
  })

  it('Given a historical lower-tier horoscope for the current week, should replace it with a full digest', async () => {
    getUniqueMock.mockResolvedValue(premiumUser())
    getOneMock.mockResolvedValue(
      rowFromCreate({
        cadence: 'horoscope',
        source: 'ai',
        locale: 'es',
        contextJson: { ...validDigest(), tier: 'half' },
      }),
    )

    const recomputed = validDigest()
    buildWeeklyDigestMock.mockReturnValue(recomputed)

    const result = await new DispatchHoroscopeUseCase().execute('user-1', undefined)

    expect(buildWeeklyDigestMock).toHaveBeenCalledTimes(1)
    expect(updateMock).toHaveBeenCalledWith(
      expect.objectContaining({
        where: { id: 'horo-1' },
        data: expect.objectContaining({ contextJson: recomputed }),
      }),
    )
    expect(createMock).not.toHaveBeenCalled()
    expect(result?.contextJson).toMatchObject({ tier: 'full' })
  })

  it('Given an existing CANNED row for the week and a successful ai regeneration, should replace the row in place (update, keep the window key) and never create a duplicate', async () => {
    getUniqueMock.mockResolvedValue(premiumUser())
    getOneMock.mockResolvedValue(
      rowFromCreate({
        cadence: 'horoscope',
        source: 'canned',
        locale: 'es',
        weeklyWindowKey: '2026-W28|es',
        contextJson: validDigest(),
      }),
    )
    getHoroscopeMock.mockResolvedValue({ title: 'Semana', body: 'Cuerpo', source: 'ai' })

    const result = await new DispatchHoroscopeUseCase().execute('user-1', validDigest())

    expect(getHoroscopeMock).toHaveBeenCalledTimes(1)
    expect(updateMock).toHaveBeenCalledTimes(1)
    expect(updateMock.mock.calls[0]?.[0]).toMatchObject({
      where: { id: 'horo-1' },
      data: { source: 'ai' },
    })
    expect(createMock).not.toHaveBeenCalled()
    expect(result?.source).toBe('ai')
  })

  it('Given an existing CANNED row and a regeneration that stays canned, should keep the existing row unchanged (no update, no create — no churn)', async () => {
    getUniqueMock.mockResolvedValue(premiumUser())
    const existingCanned = rowFromCreate({
      cadence: 'horoscope',
      source: 'canned',
      locale: 'es',
      weeklyWindowKey: '2026-W28|es',
      contextJson: validDigest(),
    })
    getOneMock.mockResolvedValue(existingCanned)
    getHoroscopeMock.mockResolvedValue({ title: 'Canned', body: 'Collective', source: 'canned' })

    const result = await new DispatchHoroscopeUseCase().execute('user-1', validDigest())

    expect(getHoroscopeMock).toHaveBeenCalledTimes(1)
    expect(updateMock).not.toHaveBeenCalled()
    expect(createMock).not.toHaveBeenCalled()
    expect(result?.source).toBe('canned')
  })

  it('Given a valid posted digest, should render it directly without recomputing and persist an ai-sourced horoscope', async () => {
    getUniqueMock.mockResolvedValue(premiumUser())
    getOneMock.mockResolvedValue(null)

    const posted = validDigest()
    const result = await new DispatchHoroscopeUseCase().execute('user-1', posted)

    expect(buildWeeklyDigestMock).not.toHaveBeenCalled()
    expect(getHoroscopeMock).toHaveBeenCalledTimes(1)
    expect(getHoroscopeMock.mock.calls[0]?.[0]).toMatchObject({ digest: posted, locale: 'es' })
    expect(createMock).toHaveBeenCalledTimes(1)
    expect(createMock.mock.calls[0]?.[0].data).toMatchObject({
      cadence: 'horoscope',
      source: 'ai',
    })
    expect(result?.cadence).toBe('horoscope')
    expect(result?.source).toBe('ai')
  })

  it('Given no posted digest (a scheduled sweep run), should build the digest server-side and announce it at info, never as an invalid-digest warning', async () => {
    getUniqueMock.mockResolvedValue(premiumUser())
    getOneMock.mockResolvedValue(null)
    const recomputed = validDigest()
    buildWeeklyDigestMock.mockReturnValue(recomputed)
    const info = vi.fn()
    const warn = vi.fn()
    const log = { info, warn } as unknown as FastifyBaseLogger

    const result = await new DispatchHoroscopeUseCase().execute('user-1', undefined, 'es', log)

    expect(buildWeeklyDigestMock).toHaveBeenCalledTimes(1)
    expect(getHoroscopeMock.mock.calls[0]?.[0]).toMatchObject({ digest: recomputed })
    expect(warn).not.toHaveBeenCalled()
    expect(
      info.mock.calls.some(
        (call) =>
          (call[0] as { event?: string } | undefined)?.event ===
          'ai.horoscope.digest_built_server_side',
      ),
    ).toBe(true)
    expect(result?.cadence).toBe('horoscope')
  })

  it('Given a stored partial-integrity chart but complete birth data, should recompute a full chart before building', async () => {
    getUniqueMock.mockResolvedValue(
      premiumUser({ natalChart: { housesReliable: true, chartIntegrity: 'partial' } }),
    )
    getOneMock.mockResolvedValue(null)
    buildWeeklyDigestMock.mockReturnValue(validDigest())

    await new DispatchHoroscopeUseCase().execute('user-1', undefined)

    expect(buildWeeklyDigestMock.mock.calls[0]?.[0]).toMatchObject({
      natalChart: { tier: 'full', chartIntegrity: 'ok', housesReliable: true },
    })
  })

  it('Given a malformed posted digest, should self-heal by recomputing server-side and render the recomputed digest', async () => {
    getUniqueMock.mockResolvedValue(premiumUser())
    getOneMock.mockResolvedValue(null)
    const recomputed = validDigest()
    buildWeeklyDigestMock.mockReturnValue(recomputed)

    const result = await new DispatchHoroscopeUseCase().execute('user-1', {
      tier: 'not-a-tier',
      transits: 'definitely-not-an-array',
    })

    expect(buildWeeklyDigestMock).toHaveBeenCalledTimes(1)
    expect(getHoroscopeMock.mock.calls[0]?.[0]).toMatchObject({ digest: recomputed })
    expect(result?.cadence).toBe('horoscope')
  })

  it('Given a valid-looking posted digest but incomplete birth data, should fail closed without rendering', async () => {
    getUniqueMock.mockResolvedValue(premiumUser({ birthTime: null }))
    getOneMock.mockResolvedValue(null)
    const result = await new DispatchHoroscopeUseCase().execute('user-1', validDigest())

    expect(buildWeeklyDigestMock).not.toHaveBeenCalled()
    expect(getHoroscopeMock).not.toHaveBeenCalled()
    expect(result).toBeNull()
  })

  it('Given two locales in the same week, should persist under distinct per-locale window keys so neither freezes the other', async () => {
    getUniqueMock.mockResolvedValue(premiumUser())
    getOneMock.mockResolvedValue(null)

    await new DispatchHoroscopeUseCase().execute('user-1', validDigest(), 'es')
    await new DispatchHoroscopeUseCase().execute('user-1', validDigest(), 'en')

    const esKey = createMock.mock.calls[0]?.[0].data.weeklyWindowKey
    const enKey = createMock.mock.calls[1]?.[0].data.weeklyWindowKey
    expect(esKey).toMatch(/\|es$/)
    expect(enKey).toMatch(/\|en$/)
    expect(esKey).not.toBe(enKey)
  })

  it('Given an ES row already exists, should still look up EN under its own per-locale key (dedup is per-locale)', async () => {
    getUniqueMock.mockResolvedValue(premiumUser())
    getOneMock.mockResolvedValue(null)

    await new DispatchHoroscopeUseCase().execute('user-1', validDigest(), 'en')

    const lookupKey = getOneMock.mock.calls[0]?.[0]?.where?.weeklyWindowKey
    expect(lookupKey).toMatch(/\|en$/)
  })

  it('Given the horoscope pipeline exhausts validation and returns canned prose, should persist source=canned', async () => {
    getUniqueMock.mockResolvedValue(premiumUser())
    getOneMock.mockResolvedValue(null)
    getHoroscopeMock.mockResolvedValue({ title: 'Canned', body: 'Collective', source: 'canned' })

    const result = await new DispatchHoroscopeUseCase().execute('user-1', validDigest())

    expect(createMock.mock.calls[0]?.[0].data).toMatchObject({ source: 'canned' })
    expect(result?.source).toBe('canned')
  })

  it('Given the provider is rate limited, should fall back to canned collective prose with source=canned', async () => {
    getUniqueMock.mockResolvedValue(premiumUser())
    getOneMock.mockResolvedValue(null)
    getHoroscopeMock.mockRejectedValue(new RateLimitedError())

    const result = await new DispatchHoroscopeUseCase().execute('user-1', validDigest())

    expect(buildCannedHoroscopeFallbackMock).toHaveBeenCalledTimes(1)
    expect(createMock.mock.calls[0]?.[0].data).toMatchObject({ source: 'canned' })
    expect(result?.source).toBe('canned')
  })
})

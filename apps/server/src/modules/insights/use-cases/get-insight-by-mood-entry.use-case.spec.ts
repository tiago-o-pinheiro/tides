import { describe, it, expect, vi, beforeEach } from 'vitest'
import { FormatRegistry } from '@sinclair/typebox'
import type { InsightItem as PrismaInsightItem } from '@prisma/client'

const ISO_DATE_TIME = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(\.\d+)?(Z|[+-]\d{2}:\d{2})$/
FormatRegistry.Set('date-time', (value) => ISO_DATE_TIME.test(value))

const insightGetOneMock = vi.fn()
const insightCreateMock = vi.fn()
const insightUpdateMock = vi.fn()
const insightDeleteMock = vi.fn()
const moodEntryGetUniqueMock = vi.fn()

vi.mock('../repositories/insight-item.repository', () => ({
  InsightItemRepository: class {
    getOne = insightGetOneMock
    create = insightCreateMock
    update = insightUpdateMock
    delete = insightDeleteMock
  },
}))

vi.mock('../../mood-entry/repositories/mood-entry.repository', () => ({
  MoodEntryRepository: class {
    getUnique = moodEntryGetUniqueMock
  },
}))

const { GetInsightByMoodEntryUseCase } = await import('./get-insight-by-mood-entry.use-case')
const { buildCannedFallback } = await import('../../../services/ai/canned-fallback')
const { moodLessFallback } = await import('../../../services/ai/mood-less-fallback')

const CATALAN_TITLE = 'una marea de sensacions'
const CATALAN_BODY =
  'Avui pots sentir una marea arran de pell, tocant la relació propera que tens amb els altres.'

const ES_RESTLESS_TITLES = [
  'Un pequeño desasosiego.',
  'El día se movió sin ti.',
  'Un picor silencioso.',
]

const catalanDailyRow = (overrides: Partial<PrismaInsightItem> = {}): PrismaInsightItem => ({
  id: 'insight-ca-1',
  userId: 'user-1',
  moodEntryId: 'entry-1',
  cadence: 'daily',
  source: 'ai',
  locale: 'ca',
  title: CATALAN_TITLE,
  body: CATALAN_BODY,
  contextJson: { isoDate: '2026-08-09', intensity: 3, descriptor: 'inquiet' },
  readingJson: null,
  weeklyWindowKey: null,
  civilDayKey: null,
  templateId: null,
  createdAt: new Date('2026-08-09T12:00:00.000Z'),
  ...overrides,
})

const moodEntry = (overrides: Record<string, unknown> = {}) => ({
  id: 'entry-1',
  intensity: 3,
  descriptor: 'inquiet',
  reflection: 'alguna cosa',
  moodSlot: null,
  capturedAt: new Date('2026-08-09T19:30:00.000Z'),
  moonPhase: { phase: 'waxing_gibbous', illumination: 0.7 },
  astroSnapshot: null,
  weatherSnapshot: {
    temperatureC: 24,
    weatherCode: 1,
    cloudCoverPct: 10,
    precipitationMm: 0,
    isLiveAnchored: true,
  },
  ...overrides,
})

describe('[GetInsightByMoodEntryUseCase]', () => {
  beforeEach(() => {
    insightGetOneMock.mockReset()
    insightCreateMock.mockReset()
    insightUpdateMock.mockReset()
    insightDeleteMock.mockReset()
    moodEntryGetUniqueMock.mockReset()
  })

  it('Given a daily row exists in the requested locale, should return that row untouched and never read the mood entry', async () => {
    insightGetOneMock.mockResolvedValueOnce(
      catalanDailyRow({ id: 'insight-es-1', locale: 'es', title: 'Una marea de sensaciones' }),
    )

    const result = await new GetInsightByMoodEntryUseCase().execute('user-1', 'entry-1', 'es')

    expect(result?.title).toBe('Una marea de sensaciones')
    expect(result?.source).toBe('ai')
    expect(result?.locale).toBe('es')
    expect(result?.localeSubstituted).toBeUndefined()
    expect(moodEntryGetUniqueMock).not.toHaveBeenCalled()
  })

  it('Given the stored row is canned in the requested locale, should not mark it as a locale substitution', async () => {
    insightGetOneMock.mockResolvedValueOnce(
      catalanDailyRow({
        id: 'insight-es-canned',
        locale: 'es',
        source: 'canned',
        title: 'Un pequeño desasosiego.',
      }),
    )

    const result = await new GetInsightByMoodEntryUseCase().execute('user-1', 'entry-1', 'es')

    expect(result?.source).toBe('canned')
    expect(result?.localeSubstituted).toBeUndefined()
  })



  it('Given a foreign-locale row is substituted, should not write to or delete the stored row', async () => {
    insightGetOneMock.mockResolvedValueOnce(null).mockResolvedValueOnce(catalanDailyRow())
    moodEntryGetUniqueMock.mockResolvedValue(moodEntry())

    await new GetInsightByMoodEntryUseCase().execute('user-1', 'entry-1', 'es')

    expect(insightCreateMock).not.toHaveBeenCalled()
    expect(insightUpdateMock).not.toHaveBeenCalled()
    expect(insightDeleteMock).not.toHaveBeenCalled()
  })

  it('Given a foreign row for an entry kept with words and no mood, should substitute the canned line that names no feeling', async () => {
    insightGetOneMock.mockResolvedValueOnce(null).mockResolvedValueOnce(catalanDailyRow())
    moodEntryGetUniqueMock.mockResolvedValue(moodEntry({ descriptor: '', moodSlot: null }))

    const result = await new GetInsightByMoodEntryUseCase().execute('user-1', 'entry-1', 'es')

    expect(result).toMatchObject({ ...moodLessFallback.es, source: 'canned', locale: 'es', localeSubstituted: true })
  })

  it('Given a foreign row for an entry with a mood, should substitute the same canned line as before', async () => {
    insightGetOneMock.mockResolvedValueOnce(null).mockResolvedValueOnce(catalanDailyRow())
    moodEntryGetUniqueMock.mockResolvedValue(moodEntry())

    const result = await new GetInsightByMoodEntryUseCase().execute('user-1', 'entry-1', 'es')

    expect(result).toMatchObject({
      title: 'En un punto medio.',
      body: 'Has elegido una intensidad media para esta sensación. Es suficiente para recordar cómo te has sentido hoy.',
      localeSubstituted: true,
    })
  })

  it('Given the foreign row is a mindset row, should serve the Spanish mindset text for its time of day', async () => {
    insightGetOneMock
      .mockResolvedValueOnce(null)
      .mockResolvedValueOnce(
        catalanDailyRow({ contextJson: { kind: 'mindset', timeOfDay: 'evening' } }),
      )
    moodEntryGetUniqueMock.mockResolvedValue(moodEntry({ reflection: '' }))

    const result = await new GetInsightByMoodEntryUseCase().execute('user-1', 'entry-1', 'es')

    expect(result?.title).toBe('Al final de la tarde')
    expect(result?.locale).toBe('es')
    expect(result?.source).toBe('canned')
    expect(result?.localeSubstituted).toBe(true)
  })

  it('Given a foreign row whose mood entry no longer exists, should return null rather than the foreign text', async () => {
    insightGetOneMock.mockResolvedValueOnce(null).mockResolvedValueOnce(catalanDailyRow())
    moodEntryGetUniqueMock.mockResolvedValue(null)

    const result = await new GetInsightByMoodEntryUseCase().execute('user-1', 'entry-1', 'es')

    expect(result).toBeNull()
  })

  it('Given no daily row for the entry, should return null', async () => {
    insightGetOneMock.mockResolvedValue(null)

    const result = await new GetInsightByMoodEntryUseCase().execute('user-1', 'entry-1', 'es')

    expect(result).toBeNull()
    expect(moodEntryGetUniqueMock).not.toHaveBeenCalled()
  })

  it('Given a client that sends no locale, should still return the stored row unchanged', async () => {
    insightGetOneMock.mockResolvedValueOnce(catalanDailyRow())

    const result = await new GetInsightByMoodEntryUseCase().execute('user-1', 'entry-1')

    expect(result?.title).toBe(CATALAN_TITLE)
    expect(result?.source).toBe('ai')
    expect(result?.localeSubstituted).toBeUndefined()
  })
})

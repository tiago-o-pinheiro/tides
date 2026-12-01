import { FormatRegistry } from '@sinclair/typebox'
import { beforeEach, describe, expect, it, vi } from 'vitest'
const spies = vi.hoisted(() => ({ insights: vi.fn(), mentions: vi.fn(), entries: vi.fn() }))
vi.mock('../repositories/diary.repository', () => ({
  DiaryRepository: class {
    insights = spies.insights
    mentions = spies.mentions
  },
}))
vi.mock('../../mood-entry/repositories/mood-entry.repository', () => ({
  MoodEntryInclude: { weatherSnapshot: true },
  MoodEntryRepository: class {
    getMany = spies.entries
  },
}))
import { GetMoodEntriesUseCase } from '../../mood-entry/use-cases/get-mood-entries.use-case'
import { buildCannedFallback } from '../../../services/ai/canned-fallback'
FormatRegistry.Set('date-time', (s) => Number.isFinite(Date.parse(s)))
const now = new Date('2026-10-29T08:00:00Z')
const entry = (id: string) => ({
  id,
  userId: 'owner',
  reflection: 'Ana came by.',
  descriptor: 'quiet',
  intensity: 2,
  moodSlot: 1,
  localDayKey: '2026-10-29',
  capturedAt: now,
  createdAt: now,
  updatedAt: now,
  safetyFlag: false,
  moonPhase: null,
  astroSnapshot: null,
  weatherSnapshot: null,
  placeLabel: null,
  placeLat: null,
  placeLng: null,
  lightBucket: null,
})
const insight = (id: string, locale = 'es') => ({
  id: `insight-${id}`,
  userId: 'owner',
  moodEntryId: id,
  cadence: 'daily',
  source: 'openai',
  locale,
  title: `Title ${id}`,
  body: 'The complete body.',
  contextJson: {},
  createdAt: now,
})
beforeEach(() => {
  spies.entries.mockReset().mockResolvedValue([entry('a')])
  spies.insights.mockReset().mockResolvedValue([])
  spies.mentions.mockReset().mockResolvedValue([])
})
describe('batched diary cards', () => {
  it('uses one insight and one mention query for a 15-row array, with no AI', async () => {
    const rows = Array.from({ length: 15 }, (_, i) => entry(`entry-${i}`))
    spies.entries.mockResolvedValue(rows)
    spies.insights.mockResolvedValue(rows.map((row) => insight(row.id)))
    spies.mentions.mockResolvedValue(
      rows.flatMap((row) =>
        Array.from({ length: 3 }, (_, i) => ({
          moodEntryId: row.id,
          labelId: `l${i}`,
          kind: 'person',
          key: `ana${i}`,
          display: 'Ana',
        })),
      ),
    )
    const result = await new GetMoodEntriesUseCase().execute('owner', {
      withDiaryCards: true,
      locale: 'es',
      limit: 15,
    })
    expect(result).toHaveLength(15)
    expect(spies.insights).toHaveBeenCalledExactlyOnceWith(
      'owner',
      rows.map((row) => row.id),
      'es',
    )
    expect(spies.mentions).toHaveBeenCalledExactlyOnceWith(
      'owner',
      rows.map((row) => row.id),
    )
    for (const row of result) {
      expect(row.diaryCard?.title).toBe(`Title ${row.id}`)
      expect(row.diaryCard?.labels).toHaveLength(3)
      expect(row.reflection).toBe('Ana came by.')
      expect(row.intensity).toBe(2)
    }
  })
  it('leaves the legacy array and id cursor behavior unchanged', async () => {
    const rows = await new GetMoodEntriesUseCase().execute('owner', {
      cursor: 'previous',
      limit: 15,
    })
    expect(spies.entries.mock.calls[0]![0]).toMatchObject({
      cursor: { id: 'previous' },
      skip: 1,
      take: 15,
    })
    expect(rows[0]).not.toHaveProperty('diaryCard')
    expect(spies.insights).not.toHaveBeenCalled()
    expect(spies.mentions).not.toHaveBeenCalled()
  })
  it('keeps missing-insight and legacy civil-key states null', async () => {
    spies.entries.mockResolvedValue([{ ...entry('a'), localDayKey: null }])
    const rows = await new GetMoodEntriesUseCase().execute('owner', { withDiaryCards: true })
    expect(rows[0]!.diaryCard).toEqual({ localDayKey: null, title: null, labels: [] })
  })
  it.each(['openai', 'canned'])(
    'uses a bound %s title in the requested locale, regardless of AI availability',
    async (source) => {
      spies.insights.mockResolvedValue([{ ...insight('a'), source }])
      expect(
        (
          await new GetMoodEntriesUseCase().execute('owner', { withDiaryCards: true, locale: 'es' })
        )[0]!.diaryCard?.title,
      ).toBe('Title a')
    },
  )
  it('substitutes another locale with exactly the day-page canned rules', async () => {
    spies.insights.mockResolvedValue([insight('a', 'en')])
    const rows = await new GetMoodEntriesUseCase().execute('owner', {
      withDiaryCards: true,
      locale: 'es',
    })
    const expected = buildCannedFallback({
      cadence: 'daily',
      locale: 'es',
      seed: 'a',
      intensity: 2,
      hasMood: true,
      moonPhase: null,
      weather: null,
    })
    expect(rows[0]!.diaryCard?.title).toBe(expected.title)
  })
  it('uses the no-mood fallback without inventing an insight for a missing one', async () => {
    spies.entries.mockResolvedValue([{ ...entry('a'), descriptor: '', moodSlot: null }])
    spies.insights.mockResolvedValue([insight('a', 'en')])
    const rows = await new GetMoodEntriesUseCase().execute('owner', {
      withDiaryCards: true,
      locale: 'pt-br',
    })
    expect(rows[0]!.diaryCard?.title).toBeTypeOf('string')
    spies.insights.mockResolvedValue([])
    expect(
      (
        await new GetMoodEntriesUseCase().execute('owner', {
          withDiaryCards: true,
          locale: 'pt-br',
        })
      )[0]!.diaryCard?.title,
    ).toBeNull()
  })
  it('hides flagged labels and titles', async () => {
    spies.entries.mockResolvedValue([{ ...entry('a'), safetyFlag: true }])
    spies.insights.mockResolvedValue([insight('a')])
    spies.mentions.mockResolvedValue([
      { moodEntryId: 'a', labelId: 'l', kind: 'person', key: 'ana', display: 'Ana' },
    ])
    expect(
      (await new GetMoodEntriesUseCase().execute('owner', { withDiaryCards: true }))[0]!.diaryCard,
    ).toEqual({ localDayKey: '2026-10-29', title: null, labels: [] })
  })
})

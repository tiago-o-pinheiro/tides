import { FormatRegistry } from '@sinclair/typebox'
import { Value } from '@sinclair/typebox/value'
import type { InsightItem as PrismaInsightItem } from '@prisma/client'
import { Models } from '@tides/models'
import { describe, it, expect, vi, beforeEach } from 'vitest'

const ISO_DATE_TIME = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(\.\d+)?(Z|[+-]\d{2}:\d{2})$/
FormatRegistry.Set('date-time', (value) => ISO_DATE_TIME.test(value))

type InsightWhere = {
  id?: { in: string[] }
  userId?: string
  moodEntryId?: string
  cadence?: string
  locale?: string
}

const spies = vi.hoisted(() => ({
  enqueue: vi.fn<(job: () => Promise<void>) => boolean>(),
  dispatchExecute: vi.fn(),
  moodEntryGetUnique: vi.fn(),
}))

const store = vi.hoisted(() => ({ rows: [] as PrismaInsightItem[] }))

const matches = (row: PrismaInsightItem, where: InsightWhere): boolean =>
  (where.id === undefined || where.id.in.includes(row.id)) &&
  (where.userId === undefined || row.userId === where.userId) &&
  (where.moodEntryId === undefined || row.moodEntryId === where.moodEntryId) &&
  (where.cadence === undefined || row.cadence === where.cadence) &&
  (where.locale === undefined || row.locale === where.locale)

vi.mock('../repositories/insight-item.repository', () => ({
  InsightItemRepository: class {
    getMany = async ({ where }: { where: InsightWhere }) =>
      store.rows.filter((row) => matches(row, where))
    getOne = async ({ where }: { where: InsightWhere }) =>
      [...store.rows]
        .filter((row) => matches(row, where))
        .sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime())[0] ?? null
    deleteMany = async ({ where }: { where: InsightWhere }) => {
      const before = store.rows.length
      store.rows = store.rows.filter((row) => !matches(row, where))
      return { count: before - store.rows.length }
    }
  },
}))

vi.mock('../../mood-entry/repositories/mood-entry.repository', () => ({
  MoodEntryRepository: class {
    getUnique = spies.moodEntryGetUnique
  },
}))

vi.mock('./dispatch-insight.use-case', () => ({
  DispatchInsightUseCase: class {
    execute = spies.dispatchExecute
  },
}))

vi.mock('../../../services/dispatch-queue/dispatch-queue', () => ({
  enqueue: spies.enqueue,
}))

import { RequestFirstWordsReadingUseCase } from './request-first-words-reading.use-case'
import { GetInsightByMoodEntryUseCase } from './get-insight-by-mood-entry.use-case'

const insightRow = (overrides: Partial<PrismaInsightItem>): PrismaInsightItem => ({
  id: 'insight-1',
  userId: 'user-1',
  moodEntryId: 'entry-1',
  cadence: 'daily',
  source: 'ai',
  locale: 'es',
  title: 'Sin palabras',
  body: 'Hoy no hay palabras, y no hacen falta.',
  contextJson: { kind: 'mindset', timeOfDay: 'evening' },
  readingJson: null,
  weeklyWindowKey: null,
  civilDayKey: null,
  templateId: null,
  createdAt: new Date('2026-10-26T20:00:05.000Z'),
  ...overrides,
})

const WORDLESS_READING = insightRow({ id: 'reading-wordless' })

const WORDS_READING = insightRow({
  id: 'reading-words',
  title: 'La caminata de vuelta',
  body: 'La reunión se alargó.\n\n¿Qué te devolvió la caminata?',
  contextJson: { prompt: 'reading-v1', reflection: 'La reunión se alargó.' },
  readingJson: {
    version: Models.INSIGHT_READING_VERSION,
    paragraphs: ['La reunión se alargó.'],
    echo: null,
    question: '¿Qué te devolvió la caminata?',
    care: false,
  },
  createdAt: new Date('2026-10-26T21:10:09.000Z'),
})

const request = (safetyFlagged = false) =>
  new RequestFirstWordsReadingUseCase().execute({
    userId: 'user-1',
    moodEntryId: 'entry-1',
    safetyFlagged,
    timeOfDay: 'evening',
    astrologyCapable: true,
  })

const served = () => new GetInsightByMoodEntryUseCase().execute('user-1', 'entry-1', 'es')

const runQueuedJobs = async (): Promise<void> => {
  for (const [job] of spies.enqueue.mock.calls) await job()
}

describe('[RequestFirstWordsReadingUseCase] what the day page is served around the first words', () => {
  beforeEach(() => {
    store.rows = [WORDLESS_READING]
    spies.enqueue.mockReset().mockReturnValue(true)
    spies.moodEntryGetUnique.mockReset()
    spies.dispatchExecute.mockReset().mockImplementation(async () => {
      store.rows.push(WORDS_READING)
    })
  })

  it('Given the wordless reading is being served, should stop serving it once the new reading is asked for', async () => {
    expect(await served()).toMatchObject({ id: 'reading-wordless' })

    await request()

    expect(await served()).toBeNull()
  })

  it('Given the new reading lands, should serve it in the same shape the shipped client reads', async () => {
    const before = await served()

    await request()
    await runQueuedJobs()
    const after = await served()

    expect(after).toMatchObject({
      id: 'reading-words',
      moodEntryId: 'entry-1',
      cadence: 'daily',
      title: 'La caminata de vuelta',
      body: 'La reunión se alargó.\n\n¿Qué te devolvió la caminata?',
      reading: { paragraphs: ['La reunión se alargó.'], question: '¿Qué te devolvió la caminata?' },
    })
    expect(Value.Check(Models.InsightItem, before)).toBe(true)
    expect(Value.Check(Models.InsightItem, after)).toBe(true)
  })

  it('Given a full queue, should keep serving the wordless reading', async () => {
    spies.enqueue.mockReturnValue(false)

    await request()

    expect(await served()).toMatchObject({ id: 'reading-wordless' })
  })

  it('Given the new reading landing before the wordless one is removed, should keep the new one', async () => {
    spies.enqueue.mockImplementation((job) => {
      void job()
      return true
    })

    await request()
    await Promise.resolve()

    expect(await served()).toMatchObject({ id: 'reading-words' })
  })

  it('Given flagged words, should serve no reading at all, as a flagged new entry gets', async () => {
    await request(true)
    await runQueuedJobs()

    expect(await served()).toBeNull()
    expect(spies.enqueue).not.toHaveBeenCalled()
  })

  it('Given a reading of words already stored, should keep serving it and ask for nothing', async () => {
    store.rows = [WORDS_READING]

    await request()

    expect(await served()).toMatchObject({ id: 'reading-words' })
    expect(spies.enqueue).not.toHaveBeenCalled()
  })

  it('Given the wordless reading in two locales, should stop serving either', async () => {
    store.rows = [WORDLESS_READING, insightRow({ id: 'reading-wordless-en', locale: 'en' })]

    await request()

    expect(await served()).toBeNull()
    expect(await new GetInsightByMoodEntryUseCase().execute('user-1', 'entry-1')).toBeNull()
  })

  it("Given another entry's reading, should leave it alone", async () => {
    const otherEntry = insightRow({ id: 'reading-other', moodEntryId: 'entry-2' })
    store.rows = [WORDLESS_READING, otherEntry]

    await request()

    expect(store.rows).toEqual([otherEntry])
  })
})

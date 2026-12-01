import { FormatRegistry } from '@sinclair/typebox'
import { Prisma } from '@prisma/client'
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'

const ISO_DATE_TIME = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(\.\d+)?(Z|[+-]\d{2}:\d{2})$/
FormatRegistry.Set('date-time', (value) => ISO_DATE_TIME.test(value))

type StoredEntry = Record<string, unknown> & { reflection: string; safetyFlag: boolean }
type StoredInsight = { id: string; moodEntryId: string; cadence: string; contextJson: unknown }

const spies = vi.hoisted(() => ({
  moodEntryGetUnique: vi.fn(),
  moodEntryUpdate: vi.fn(),
  insightGetMany: vi.fn(),
  insightDeleteMany: vi.fn(),
  screenSelfHarm: vi.fn<() => Promise<boolean | null>>(),
  userGetUnique: vi.fn(),
  enqueue: vi.fn<(job: () => Promise<void>) => boolean>(),
  dispatchExecute: vi.fn(),
}))

vi.mock('../repositories/mood-entry.repository', () => ({
  MoodEntryInclude: { weatherSnapshot: true },
  MoodEntryRepository: class {
    getUnique = spies.moodEntryGetUnique
    update = spies.moodEntryUpdate
  },
}))

vi.mock('../../auth/repositories/user.repository', () => ({
  UserRepository: class {
    getUnique = spies.userGetUnique
  },
}))

vi.mock('../../insights/repositories/insight-item.repository', () => ({
  InsightItemRepository: class {
    getMany = spies.insightGetMany
    deleteMany = spies.insightDeleteMany
  },
}))

vi.mock('../../insights/use-cases/release-quoted-echoes.use-case', () => ({
  ReleaseQuotedEchoesUseCase: class {
    execute = async () => 0
  },
}))

vi.mock('../../insights/use-cases/dispatch-insight.use-case', () => ({
  DispatchInsightUseCase: class {
    execute = spies.dispatchExecute
  },
}))

vi.mock('../../../services/dispatch-queue/dispatch-queue', () => ({
  enqueue: spies.enqueue,
}))

vi.mock('../../../services/weather/weather-cache', () => ({
  getCachedWeatherSnapshot: vi.fn(),
}))

vi.mock('../../../services/ai/moderation-client', () => ({
  screenSelfHarm: spies.screenSelfHarm,
}))

import { UpdateMoodEntryUseCase } from './update-mood-entry.use-case'

const NOW = new Date('2026-10-27T00:00:00.000Z')
const SAO_PAULO_DAY = { from: '2026-10-26T03:00:00.000Z', to: '2026-10-27T03:00:00.000Z' }
const WORDS = 'Hoje a reunião foi longa e saí cansada, mas a caminhada de volta ajudou.'

const wordlessEntry = (overrides: Partial<StoredEntry> = {}): StoredEntry => ({
  id: 'entry-1',
  userId: 'user-1',
  intensity: 2,
  moodSlot: 1,
  descriptor: 'cansada',
  reflection: '',
  capturedAt: new Date('2026-10-26T23:30:00.000Z'),
  localDayKey: '2026-10-26',
  moonPhase: null,
  moonSign: null,
  astroSnapshot: null,
  safetyFlag: false,
  lightBucket: null,
  placeLabel: null,
  placeLat: null,
  placeLng: null,
  createdAt: new Date('2026-10-26T23:30:00.000Z'),
  updatedAt: new Date('2026-10-26T23:30:00.000Z'),
  ...overrides,
})

const mindsetReading: StoredInsight = {
  id: 'reading-wordless',
  moodEntryId: 'entry-1',
  cadence: 'daily',
  contextJson: { kind: 'mindset', timeOfDay: 'evening' },
}

const wordsReading: StoredInsight = {
  id: 'reading-words',
  moodEntryId: 'entry-1',
  cadence: 'daily',
  contextJson: { prompt: 'reading-v1', reflection: 'an earlier sentence' },
}

let storedEntry: StoredEntry
let storedInsights: StoredInsight[]

const recordNotFound = (): Prisma.PrismaClientKnownRequestError =>
  new Prisma.PrismaClientKnownRequestError('Record to update not found.', {
    code: 'P2025',
    clientVersion: Prisma.prismaVersion.client,
  })

const edit = (
  payload: Record<string, unknown>,
  astrologyCapable?: boolean,
): Promise<{ reflection: string; safetyFlag?: boolean }> =>
  new UpdateMoodEntryUseCase().execute(
    'user-1',
    'entry-1',
    payload,
    SAO_PAULO_DAY,
    undefined,
    true,
    astrologyCapable,
  ) as Promise<{ reflection: string; safetyFlag?: boolean }>

const queuedJobs = (): Array<() => Promise<void>> => spies.enqueue.mock.calls.map(([job]) => job)

const runQueuedJobs = async (): Promise<void> => {
  for (const job of queuedJobs()) await job()
}

describe('[UpdateMoodEntryUseCase] the first words of a wordless entry earn one new reading', () => {
  beforeEach(() => {
    vi.useFakeTimers({ toFake: ['Date'] })
    vi.setSystemTime(NOW)
    storedEntry = wordlessEntry()
    storedInsights = [mindsetReading]

    spies.moodEntryGetUnique
      .mockReset()
      .mockImplementation(async () => ({ ...storedEntry, weatherSnapshot: null }))
    spies.moodEntryUpdate
      .mockReset()
      .mockImplementation(
        async ({
          where,
          data,
        }: {
          where: { id: string; reflection?: string; firstWordsReadingAt?: null }
          data: Partial<StoredEntry>
        }) => {
          if (where.reflection !== undefined && where.reflection !== storedEntry.reflection)
            throw recordNotFound()
          if (
            where.firstWordsReadingAt === null &&
            (storedEntry.firstWordsReadingAt ?? null) !== null
          )
            throw recordNotFound()
          storedEntry = { ...storedEntry, ...data }
          return { ...storedEntry, weatherSnapshot: null }
        },
      )
    spies.insightGetMany
      .mockReset()
      .mockImplementation(async ({ where }: { where: { moodEntryId: string; cadence: string } }) =>
        storedInsights.filter(
          (row) => row.moodEntryId === where.moodEntryId && row.cadence === where.cadence,
        ),
      )
    spies.insightDeleteMany
      .mockReset()
      .mockImplementation(
        async ({ where }: { where: { id: { in: string[] } } }) => {
          const kept = storedInsights.filter((row) => !where.id.in.includes(row.id))
          const count = storedInsights.length - kept.length
          storedInsights = kept
          return { count }
        },
      )
    spies.screenSelfHarm.mockReset().mockResolvedValue(false)
    spies.userGetUnique.mockReset().mockResolvedValue({ aiReflectionsEnabled: true })
    spies.enqueue.mockReset().mockReturnValue(true)
    spies.dispatchExecute.mockReset().mockResolvedValue(undefined)
  })

  afterEach(() => {
    vi.useRealTimers()
  })

  it('Given a wordless entry and its first words, should ask for exactly one reading of those words, for the hour it was written', async () => {
    const saved = await edit({ reflection: WORDS })

    expect(saved.reflection).toBe(WORDS)
    expect(spies.enqueue).toHaveBeenCalledTimes(1)
    await runQueuedJobs()
    expect(spies.dispatchExecute).toHaveBeenCalledTimes(1)
    expect(spies.dispatchExecute).toHaveBeenCalledWith({
      moodEntryId: 'entry-1',
      userId: 'user-1',
      kind: 'reflection',
      timeOfDay: 'evening',
      astrologyCapable: true,
      log: undefined,
    })
  })

  it('Given the first words, should have removed the wordless reading by the time the edit answers, with the new one still to come', async () => {
    await edit({ reflection: WORDS })

    expect(storedInsights).toEqual([])
    expect(spies.dispatchExecute).not.toHaveBeenCalled()
  })

  it('Given the first words, should keep the reading off the request: it is queued, not awaited', async () => {
    spies.dispatchExecute.mockImplementation(() => new Promise<void>(() => undefined))

    await expect(edit({ reflection: WORDS })).resolves.toMatchObject({ reflection: WORDS })
    expect(spies.dispatchExecute).not.toHaveBeenCalled()
  })

  it('Given a second edit of the words, should ask for no further reading', async () => {
    await edit({ reflection: WORDS })
    await edit({ reflection: `${WORDS} Depois liguei para a minha irmã.` })

    expect(spies.enqueue).toHaveBeenCalledTimes(1)
  })

  it('Given the same edit retried after the first one landed, should ask for no second reading', async () => {
    await edit({ reflection: WORDS })
    await edit({ reflection: WORDS })

    expect(spies.enqueue).toHaveBeenCalledTimes(1)
  })

  it('Given two copies of the same edit racing over the wordless entry, should ask for one reading and save the words through both', async () => {
    const [first, second] = await Promise.all([
      edit({ reflection: WORDS }),
      edit({ reflection: WORDS }),
    ])

    expect(first.reflection).toBe(WORDS)
    expect(second.reflection).toBe(WORDS)
    expect(spies.moodEntryGetUnique).toHaveBeenCalledTimes(2)
    expect(spies.moodEntryUpdate).toHaveBeenCalledTimes(3)
    expect(spies.enqueue).toHaveBeenCalledTimes(1)
    expect(storedEntry.reflection).toBe(WORDS)
  })

  it('Given an entry that already had words, should ask for no reading and leave its reading alone', async () => {
    storedEntry = wordlessEntry({ reflection: 'Um dia comprido.' })
    storedInsights = [wordsReading]

    await edit({ reflection: WORDS })

    expect(spies.enqueue).not.toHaveBeenCalled()
    expect(spies.insightGetMany).not.toHaveBeenCalled()
    expect(storedInsights).toEqual([wordsReading])
  })

  it('Given words cleared and written again after a reading of words exists, should ask for no further reading', async () => {
    storedInsights = [wordsReading]

    await edit({ reflection: WORDS })

    expect(spies.enqueue).not.toHaveBeenCalled()
    expect(storedInsights).toEqual([wordsReading])
  })

  it('Given a wordless entry whose reading never arrived, should still ask for the reading of its first words', async () => {
    storedInsights = []

    await edit({ reflection: WORDS })

    expect(spies.enqueue).toHaveBeenCalledTimes(1)
  })

  it('Given first words the screening flags, should withhold the reading, remove the wordless one and answer with the flag', async () => {
    spies.screenSelfHarm.mockResolvedValue(true)

    const saved = await edit({ reflection: 'Quero desaparecer.' })

    expect(spies.screenSelfHarm).toHaveBeenCalledWith(
      'Quero desaparecer.',
      expect.any(AbortSignal),
      undefined,
    )
    expect(storedEntry.safetyFlag).toBe(true)
    expect(saved.safetyFlag).toBe(true)
    expect(storedInsights).toEqual([])
    expect(spies.enqueue).not.toHaveBeenCalled()
  })

  it('Given first words and the screening unavailable, should ask for the reading as a new entry with words does', async () => {
    spies.screenSelfHarm.mockResolvedValue(null)

    await edit({ reflection: WORDS })

    expect(spies.screenSelfHarm).toHaveBeenCalledTimes(1)
    expect(spies.enqueue).toHaveBeenCalledTimes(1)
  })

  it('Given the screening has run before the reading is asked for, should never queue the words unscreened', async () => {
    const order: string[] = []
    spies.screenSelfHarm.mockImplementation(async () => {
      order.push('screened')
      return false
    })
    spies.enqueue.mockImplementation(() => {
      order.push('queued')
      return true
    })

    await edit({ reflection: WORDS })

    expect(order).toEqual(['screened', 'queued'])
  })

  it('Given AI reflections off, should neither screen the words nor touch or ask for a reading', async () => {
    spies.userGetUnique.mockResolvedValue({ aiReflectionsEnabled: false })

    const saved = await edit({ reflection: WORDS })

    expect(saved.reflection).toBe(WORDS)
    expect(spies.screenSelfHarm).not.toHaveBeenCalled()
    expect(spies.insightGetMany).not.toHaveBeenCalled()
    expect(storedInsights).toEqual([mindsetReading])
    expect(spies.enqueue).not.toHaveBeenCalled()
  })

  it('Given a client that does not declare astrology, should ask for the reading without astrology context', async () => {
    await edit({ reflection: WORDS }, false)
    await runQueuedJobs()

    expect(spies.dispatchExecute).toHaveBeenCalledWith(
      expect.objectContaining({ astrologyCapable: false }),
    )
  })

  it('Given only spaces as the new reflection, should ask for no reading', async () => {
    await edit({ reflection: '   ' })

    expect(spies.enqueue).not.toHaveBeenCalled()
    expect(storedInsights).toEqual([mindsetReading])
  })

  it('Given only the mood changes on a wordless entry, should ask for no reading', async () => {
    await edit({ intensity: 4 })

    expect(spies.enqueue).not.toHaveBeenCalled()
    expect(storedInsights).toEqual([mindsetReading])
  })

  it('Given the reading request fails, should still save the words', async () => {
    spies.insightGetMany.mockRejectedValue(new Error('db down'))

    await expect(edit({ reflection: WORDS })).resolves.toMatchObject({ reflection: WORDS })
    expect(storedEntry.reflection).toBe(WORDS)
  })

  it('Given a full queue, should still save the words', async () => {
    spies.enqueue.mockReturnValue(false)

    await expect(edit({ reflection: WORDS })).resolves.toMatchObject({ reflection: WORDS })
  })

  it('Given a full queue, should keep the wordless reading the entry already has', async () => {
    spies.enqueue.mockReturnValue(false)

    await edit({ reflection: WORDS })

    expect(storedInsights).toEqual([mindsetReading])
  })

  it('Given the words cleared and written again while the first reading is still queued, should queue no second reading', async () => {
    await edit({ reflection: WORDS })
    await edit({ reflection: '' })
    await edit({ reflection: 'Outras palavras, mais tarde.' })

    expect(spies.enqueue).toHaveBeenCalledTimes(1)
    expect(storedEntry.reflection).toBe('Outras palavras, mais tarde.')
  })

  it('Given the first words claimed with AI reflections off, should leave the claim for a later switch-on', async () => {
    spies.userGetUnique.mockResolvedValue({ aiReflectionsEnabled: false })
    await edit({ reflection: WORDS })

    expect(storedEntry.firstWordsReadingAt ?? null).toBeNull()
  })
})

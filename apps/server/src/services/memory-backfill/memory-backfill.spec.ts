import { describe, it, expect, vi, beforeEach, afterEach, type Mock } from 'vitest'
import { Prisma } from '@prisma/client'
import type { FastifyBaseLogger } from 'fastify'

const mocks = vi.hoisted(() => ({
  oneOffRunUpdateMany: vi.fn(),
  oneOffRunCreate: vi.fn(),
  runCreate: vi.fn(),
  runFindMany: vi.fn(),
  runUpdateMany: vi.fn(),
  runUpdate: vi.fn(),
  userGetUnique: vi.fn(),
  moodEntryGetMany: vi.fn(),
  memoryFactRecord: vi.fn(),
  getMemoryExtraction: vi.fn(),
  loadKnownNames: vi.fn(),
  labelledFactOf: vi.fn(),
  recordEntryLabels: vi.fn(),
}))

vi.mock('../db/prisma', () => ({
  prisma: {
    oneOffRun: {
      updateMany: mocks.oneOffRunUpdateMany,
      create: mocks.oneOffRunCreate,
    },
    memoryBackfillRun: {
      create: mocks.runCreate,
      findMany: mocks.runFindMany,
      updateMany: mocks.runUpdateMany,
      update: mocks.runUpdate,
    },
  },
}))

vi.mock('../../modules/auth/repositories/user.repository', () => ({
  UserRepository: class {
    getUnique = mocks.userGetUnique
  },
}))

vi.mock('../../modules/mood-entry/repositories/mood-entry.repository', () => ({
  MoodEntryRepository: class {
    getMany = mocks.moodEntryGetMany
  },
}))

vi.mock('../../modules/insights/repositories/user-memory-fact.repository', () => ({
  UserMemoryFactRepository: class {
    recordWithoutRemovedThemes = mocks.memoryFactRecord
  },
}))

vi.mock('../../modules/day-page/use-cases/label-aware-fact', () => ({
  loadKnownNames: mocks.loadKnownNames,
  labelledFactOf: mocks.labelledFactOf,
}))

vi.mock('../../modules/day-page/use-cases/record-entry-labels', () => ({
  recordEntryLabels: mocks.recordEntryLabels,
}))

vi.mock('../ai/get-memory-extraction', () => ({
  getMemoryExtraction: mocks.getMemoryExtraction,
}))

import { RateLimitedError } from '../ai/errors'
import {
  enqueueMemoryBackfill,
  runMemoryBackfillTick,
  MEMORY_BACKFILL_WINDOW_DAYS,
  MEMORY_BACKFILL_MAX_ENTRIES,
} from './memory-backfill'

const NOW = new Date('2026-08-19T09:00:00.000Z')
const DEFAULT_MAX_EXTRACTIONS_PER_TICK = 20

const logStub = (): FastifyBaseLogger =>
  ({ info: vi.fn(), warn: vi.fn(), error: vi.fn() }) as unknown as FastifyBaseLogger

const DISABLED_SWEEP_LOG_INTERVAL_MS = 60 * 60 * 1000

const disabledSweepLines = (log: FastifyBaseLogger): unknown[] =>
  (log.warn as unknown as Mock).mock.calls.filter(
    (call) => (call[0] as { event?: string } | undefined)?.event === 'memory_backfill.sweep_disabled',
  )

const uniqueConstraintError = (): Prisma.PrismaClientKnownRequestError =>
  new Prisma.PrismaClientKnownRequestError('Unique constraint failed', {
    code: 'P2002',
    clientVersion: 'test',
  })

const premiumUser = { id: 'user-1', reflectionLens: 'gestalt', language: 'en', isPremium: true, trialEndsAt: null, aiReflectionsEnabled: true }

const entry = (id: string, reflection: string) => ({
  id,
  descriptor: 'restless',
  intensity: 3,
  reflection,
})

const originalEnv = process.env['MEMORY_BACKFILL_MAX_PER_TICK']

describe('[enqueueMemoryBackfill]', () => {
  beforeEach(() => {
    mocks.runCreate.mockReset()
  })

  it('Given a fresh (userId, trigger) pair, should create the run row', async () => {
    mocks.runCreate.mockResolvedValue({})

    await enqueueMemoryBackfill('user-1', 'trial-start')

    expect(mocks.runCreate).toHaveBeenCalledWith({ data: { userId: 'user-1', trigger: 'trial-start' } })
  })

  it('Given the same pair enqueued twice, should swallow the unique-constraint collision on the second call', async () => {
    mocks.runCreate.mockRejectedValueOnce(uniqueConstraintError())

    await expect(enqueueMemoryBackfill('user-1', 'conversion')).resolves.toBeUndefined()
  })

  it('Given trial-start and conversion for the same user, should both be idempotent independently', async () => {
    mocks.runCreate.mockResolvedValue({})

    await enqueueMemoryBackfill('user-1', 'trial-start')
    await enqueueMemoryBackfill('user-1', 'conversion')

    expect(mocks.runCreate).toHaveBeenNthCalledWith(1, { data: { userId: 'user-1', trigger: 'trial-start' } })
    expect(mocks.runCreate).toHaveBeenNthCalledWith(2, { data: { userId: 'user-1', trigger: 'conversion' } })
  })

  it('Given a non-unique-constraint failure, should still resolve (never rejects) and log a warning', async () => {
    const log = logStub()
    mocks.runCreate.mockRejectedValueOnce(new Error('connection reset'))

    await expect(enqueueMemoryBackfill('user-1', 'trial-start', log)).resolves.toBeUndefined()

    expect(log.warn).toHaveBeenCalled()
  })

  it('Given a non-unique-constraint failure and no log passed, should still resolve without throwing', async () => {
    mocks.runCreate.mockRejectedValueOnce(new Error('connection reset'))

    await expect(enqueueMemoryBackfill('user-1', 'trial-start')).resolves.toBeUndefined()
  })
})

describe('[runMemoryBackfillTick]', () => {
  beforeEach(() => {
    vi.useFakeTimers()
    vi.setSystemTime(NOW)
    vi.clearAllMocks()
    delete process.env['MEMORY_BACKFILL_MAX_PER_TICK']

    mocks.oneOffRunUpdateMany.mockResolvedValue({ count: 0 })
    mocks.oneOffRunCreate.mockResolvedValue({ id: 'memory-backfill-lock' })
    mocks.runFindMany.mockResolvedValue([])
    mocks.runUpdateMany.mockResolvedValue({ count: 1 })
    mocks.runUpdate.mockResolvedValue({})
    mocks.moodEntryGetMany.mockResolvedValue([])
    mocks.userGetUnique.mockResolvedValue(premiumUser)
    mocks.memoryFactRecord.mockResolvedValue({})
    mocks.getMemoryExtraction.mockResolvedValue({
      keywords: ['job loss'],
      moodSignal: 'heavy-and-holding',
      themes: ['work'],
      openThread: { label: 'losing the job', feeling: 'dread' },
    })
  })

  afterEach(() => {
    vi.useRealTimers()
    if (originalEnv === undefined) delete process.env['MEMORY_BACKFILL_MAX_PER_TICK']
    else process.env['MEMORY_BACKFILL_MAX_PER_TICK'] = originalEnv
  })

  const runTick = async (log: FastifyBaseLogger = logStub()) => {
    const pending = runMemoryBackfillTick(log)
    await vi.runAllTimersAsync()
    return pending
  }

  it('Given the process-level lock cannot be claimed, should return null and touch nothing else', async () => {
    mocks.oneOffRunUpdateMany.mockResolvedValue({ count: 0 })
    mocks.oneOffRunCreate.mockRejectedValue(uniqueConstraintError())

    const result = await runTick()

    expect(result).toBeNull()
    expect(mocks.runFindMany).not.toHaveBeenCalled()
  })

  it('Given MEMORY_BACKFILL_MAX_PER_TICK is 0, should disable the sweep without claiming the interval lock or any run', async () => {
    process.env['MEMORY_BACKFILL_MAX_PER_TICK'] = '0'
    mocks.runFindMany.mockResolvedValue([{ id: 'run-1', userId: 'user-1', trigger: 'conversion', entriesSeen: 0 }])

    const result = await runTick()

    expect(result).toBeNull()
    expect(mocks.oneOffRunUpdateMany).not.toHaveBeenCalled()
    expect(mocks.oneOffRunCreate).not.toHaveBeenCalled()
    expect(mocks.runFindMany).not.toHaveBeenCalled()
    expect(mocks.runUpdateMany).not.toHaveBeenCalled()
    expect(mocks.runUpdate).not.toHaveBeenCalled()
    expect(mocks.getMemoryExtraction).not.toHaveBeenCalled()
  })

  it('Given the sweep is disabled across several ticks and then re-enabled, should leave the queue intact and drain it once the switch is raised', async () => {
    process.env['MEMORY_BACKFILL_MAX_PER_TICK'] = '0'
    mocks.runFindMany.mockResolvedValue([{ id: 'run-1', userId: 'user-1', trigger: 'conversion', entriesSeen: 0 }])
    mocks.moodEntryGetMany.mockResolvedValue([entry('e1', 'a long enough reflection to try extraction on')])

    await runTick()
    await runTick()
    await runTick()

    // Nothing was claimed, completed or marked in any way -- the run is still
    // exactly as it was enqueued.
    expect(mocks.runUpdateMany).not.toHaveBeenCalled()

    delete process.env['MEMORY_BACKFILL_MAX_PER_TICK']
    const resumed = await runTick()

    expect(resumed?.runsCompleted).toBe(1)
    expect(resumed?.factsWritten).toBe(1)
  })

  it('Given the sweep stays disabled tick after tick, should log it once per throttle window, not once per tick', async () => {
    process.env['MEMORY_BACKFILL_MAX_PER_TICK'] = '0'
    const log = logStub()
    // The throttle is process-wide by design, so the clock -- not test order --
    // has to decide whether the first line here is due.
    vi.setSystemTime(new Date(NOW.getTime() + 2 * DISABLED_SWEEP_LOG_INTERVAL_MS))

    await runTick(log)
    await runTick(log)
    await runTick(log)

    expect(disabledSweepLines(log)).toHaveLength(1)

    vi.setSystemTime(new Date(NOW.getTime() + 4 * DISABLED_SWEEP_LOG_INTERVAL_MS))
    await runTick(log)

    expect(disabledSweepLines(log)).toHaveLength(2)
  })

  it('Given the sweep is switched off, on, then off again inside one throttle window, should log the second flip', async () => {
    const log = logStub()
    vi.setSystemTime(new Date(NOW.getTime() + 6 * DISABLED_SWEEP_LOG_INTERVAL_MS))

    process.env['MEMORY_BACKFILL_MAX_PER_TICK'] = '0'
    await runTick(log)
    delete process.env['MEMORY_BACKFILL_MAX_PER_TICK']
    await runTick(log)
    process.env['MEMORY_BACKFILL_MAX_PER_TICK'] = '0'
    await runTick(log)

    expect(disabledSweepLines(log)).toHaveLength(2)
  })

  it('Given an enabled tick, should add no log volume beyond the existing completion line', async () => {
    const log = logStub()
    mocks.runFindMany.mockResolvedValue([{ id: 'run-1', userId: 'user-1', trigger: 'conversion', entriesSeen: 0 }])

    await runTick(log)
    await runTick(log)

    expect(disabledSweepLines(log)).toHaveLength(0)
    expect(log.warn).not.toHaveBeenCalled()
    expect(log.error).not.toHaveBeenCalled()
    expect(log.info).toHaveBeenCalledTimes(2)
  })

  it('Given MEMORY_BACKFILL_MAX_PER_TICK is unset, garbage, or negative, should fall back to the default of 20 rather than silently disabling the sweep', async () => {
    mocks.runFindMany.mockResolvedValue([{ id: 'run-1', userId: 'user-1', trigger: 'conversion', entriesSeen: 0 }])

    for (const raw of [undefined, '', 'twenty', '-1']) {
      mocks.moodEntryGetMany.mockClear()
      if (raw === undefined) delete process.env['MEMORY_BACKFILL_MAX_PER_TICK']
      else process.env['MEMORY_BACKFILL_MAX_PER_TICK'] = raw

      await runTick()

      expect(mocks.moodEntryGetMany.mock.calls[0]?.[0].take).toBe(DEFAULT_MAX_EXTRACTIONS_PER_TICK)
    }
  })

  it('Given a positive MEMORY_BACKFILL_MAX_PER_TICK, should honour it as the tick budget', async () => {
    process.env['MEMORY_BACKFILL_MAX_PER_TICK'] = '3'
    mocks.runFindMany.mockResolvedValue([{ id: 'run-1', userId: 'user-1', trigger: 'conversion', entriesSeen: 0 }])

    await runTick()

    expect(mocks.moodEntryGetMany.mock.calls[0]?.[0].take).toBe(3)
  })

  it('Given no claimable runs, should complete with an empty summary', async () => {
    const result = await runTick()

    expect(result).toEqual({ runsCompleted: 0, entriesSeen: 0, factsWritten: 0, aborted: false })
  })

  it('Given a claimed tick, should release the process lock afterward (V1)', async () => {
    await runTick()

    expect(mocks.oneOffRunUpdateMany).toHaveBeenCalledWith({
      where: { id: 'memory-backfill-lock' },
      data: { startedAt: new Date(0) },
    })
  })

  it('Given two consecutive ticks 60 seconds apart, should both claim the process lock successfully (V1, the two-tick lock proof)', async () => {
    // A minimal, faithful simulation of the OneOffRun lock row: updateMany
    // only succeeds when startedAt is older than the reclaim cutoff, exactly
    // mirroring interval-lock.ts's real where-clause semantics.
    let lockStartedAt: Date | null = null
    const LOCK_TTL_MS = 10 * 60 * 1000

    mocks.oneOffRunUpdateMany.mockImplementation(
      async ({ where, data }: { where: { startedAt?: { lt: Date } }; data: { startedAt: Date } }) => {
        if (lockStartedAt === null) return { count: 0 }
        if (where.startedAt && lockStartedAt.getTime() >= where.startedAt.lt.getTime()) {
          return { count: 0 }
        }
        lockStartedAt = data.startedAt
        return { count: 1 }
      },
    )
    mocks.oneOffRunCreate.mockImplementation(async () => {
      if (lockStartedAt !== null) throw uniqueConstraintError()
      lockStartedAt = new Date()
      return { id: 'memory-backfill-lock' }
    })

    const first = await runTick()
    expect(first).not.toBeNull()

    vi.setSystemTime(new Date(NOW.getTime() + 60_000))
    // A tick 60s later would find the un-released lock still well inside the
    // 10-minute TTL if runMemoryBackfillTick did not release it explicitly.
    expect(60_000).toBeLessThan(LOCK_TTL_MS)

    const second = await runTick()
    expect(second).not.toBeNull()
  })

  it('Given a run whose candidate query window, should scope capturedAt to the 60-day horizon and cap take at the tick budget', async () => {
    mocks.runFindMany.mockResolvedValue([{ id: 'run-1', userId: 'user-1', trigger: 'trial-start', entriesSeen: 0 }])
    mocks.moodEntryGetMany.mockResolvedValue([])

    await runTick()

    expect(MEMORY_BACKFILL_WINDOW_DAYS).toBe(60)
    const call = mocks.moodEntryGetMany.mock.calls[0]?.[0]
    const gte = call.where.capturedAt.gte as Date
    expect(NOW.getTime() - gte.getTime()).toBe(60 * 24 * 60 * 60 * 1000)
    expect(call.take).toBe(DEFAULT_MAX_EXTRACTIONS_PER_TICK)
    expect(call.where.safetyFlag).toBe(false)
    expect(call.where.memoryFact).toEqual({ is: null })
    expect(call.where.insightItems).toEqual({ some: { cadence: 'daily', userId: 'user-1' } })
  })

  it('Given the candidate query, should require a daily insight bound to the entry (the consent discriminator, privacy §6.4)', async () => {
    mocks.runFindMany.mockResolvedValue([{ id: 'run-1', userId: 'user-1', trigger: 'conversion', entriesSeen: 0 }])

    await runTick()

    const where = mocks.moodEntryGetMany.mock.calls[0]?.[0].where
    expect(where.insightItems).toEqual({ some: { cadence: 'daily', userId: 'user-1' } })
  })

  it("Given the consent discriminator, should scope it to the run's own user so the subquery cannot walk every InsightItem in the table", async () => {
    mocks.runFindMany.mockResolvedValue([{ id: 'run-1', userId: 'user-1', trigger: 'conversion', entriesSeen: 0 }])

    await runTick()

    const where = mocks.moodEntryGetMany.mock.calls[0]?.[0].where
    expect(where.insightItems.some.userId).toBe('user-1')
    expect(where.insightItems.some.userId).toBe(where.userId)
  })

  it('Given an entry written under consent and one written while the AI toggle was off, should only ever extract the consented one — even though the toggle is on again now', async () => {
    mocks.runFindMany.mockResolvedValue([{ id: 'run-1', userId: 'user-1', trigger: 'conversion', entriesSeen: 0 }])
    // The user's CURRENT state is the dangerous one: toggle back on, premium,
    // so loadEligibleUser passes. Only the per-entry predicate can protect the
    // month of reflections they wrote while the toggle was off.
    mocks.userGetUnique.mockResolvedValue({ ...premiumUser, aiReflectionsEnabled: true })

    const archive = [
      { ...entry('consented', 'wrote this with ai reflections on the whole time'), hasDailyInsight: true },
      { ...entry('withheld', 'wrote this with ai reflections deliberately turned off'), hasDailyInsight: false },
    ]
    mocks.moodEntryGetMany.mockImplementation(
      async ({ where, take }: { where: { insightItems?: { some: { cadence: string; userId: string } } }; take: number }) => {
        const requiresDailyInsight = where.insightItems?.some.cadence === 'daily'
        return archive
          .filter((candidate) => !requiresDailyInsight || candidate.hasDailyInsight)
          .slice(0, take)
          .map(({ hasDailyInsight: _hasDailyInsight, ...rest }) => rest)
      },
    )

    const result = await runTick()

    expect(mocks.getMemoryExtraction).toHaveBeenCalledTimes(1)
    expect(mocks.getMemoryExtraction).toHaveBeenCalledWith(
      expect.objectContaining({ reflection: 'wrote this with ai reflections on the whole time' }),
      expect.anything(),
    )
    expect(mocks.memoryFactRecord).toHaveBeenCalledWith(expect.objectContaining({ moodEntryId: 'consented' }))
    expect(mocks.memoryFactRecord).not.toHaveBeenCalledWith(expect.objectContaining({ moodEntryId: 'withheld' }))
    expect(result?.factsWritten).toBe(1)
  })

  describe('with ENTRY_LABELS', () => {
    const originalLabels = process.env['ENTRY_LABELS']

    beforeEach(() => {
      mocks.runFindMany.mockResolvedValue([{ id: 'run-1', userId: 'user-1', trigger: 'trial-start', entriesSeen: 0 }])
      mocks.moodEntryGetMany.mockResolvedValue([entry('e1', 'wrote this about my sister today')])
      mocks.loadKnownNames.mockResolvedValue(['Marta'])
      mocks.labelledFactOf.mockImplementation((fact: object) => ({ ...fact, extractionVersion: 'v2' }))
      mocks.recordEntryLabels.mockResolvedValue(undefined)
    })

    afterEach(() => {
      if (originalLabels === undefined) delete process.env['ENTRY_LABELS']
      else process.env['ENTRY_LABELS'] = originalLabels
    })

    it('Given the flag is off, should extract v1 and write no labels', async () => {
      delete process.env['ENTRY_LABELS']
      await runTick()

      expect(mocks.getMemoryExtraction.mock.calls[0]?.[0]).not.toHaveProperty('entryLabels')
      expect(mocks.memoryFactRecord.mock.calls[0]?.[0]).not.toHaveProperty('extractionVersion')
      expect(mocks.recordEntryLabels).not.toHaveBeenCalled()
    })

    it('Given the flag reaches the user, should send the known names, mark the fact v2 and record the labels', async () => {
      process.env['ENTRY_LABELS'] = 'all'
      await runTick()

      expect(mocks.getMemoryExtraction.mock.calls[0]?.[0]).toMatchObject({ entryLabels: { knownNames: ['Marta'] } })
      expect(mocks.memoryFactRecord).toHaveBeenCalledWith(
        expect.objectContaining({ moodEntryId: 'e1', extractionVersion: 'v2' }),
      )
      expect(mocks.recordEntryLabels).toHaveBeenCalledWith(expect.objectContaining({ moodEntryId: 'e1' }))
    })
  })

  it('Given a run already at the entries ceiling, should complete immediately without fetching candidates', async () => {
    mocks.runFindMany.mockResolvedValue([
      { id: 'run-1', userId: 'user-1', trigger: 'trial-start', entriesSeen: MEMORY_BACKFILL_MAX_ENTRIES },
    ])

    const result = await runTick()

    expect(mocks.moodEntryGetMany).not.toHaveBeenCalled()
    expect(result?.runsCompleted).toBe(1)
  })

  it('Given an ineligible user (not premium), should complete the run with zero progress and no AI call', async () => {
    mocks.runFindMany.mockResolvedValue([{ id: 'run-1', userId: 'user-1', trigger: 'trial-start', entriesSeen: 0 }])
    mocks.userGetUnique.mockResolvedValue({ ...premiumUser, isPremium: false, trialEndsAt: null })

    const result = await runTick()

    expect(mocks.getMemoryExtraction).not.toHaveBeenCalled()
    expect(mocks.runUpdateMany).toHaveBeenCalledWith({
      where: { id: 'run-1' },
      data: { completedAt: expect.any(Date), claimedAt: null },
    })
    expect(result?.runsCompleted).toBe(1)
  })

  it('Given aiReflectionsEnabled is false, should complete the run with zero progress and no AI call', async () => {
    mocks.runFindMany.mockResolvedValue([{ id: 'run-1', userId: 'user-1', trigger: 'conversion', entriesSeen: 0 }])
    mocks.userGetUnique.mockResolvedValue({ ...premiumUser, aiReflectionsEnabled: false })

    await runTick()

    expect(mocks.getMemoryExtraction).not.toHaveBeenCalled()
  })

  it('Given a thin reflection under 15 characters, should skip the AI call but still count it as seen', async () => {
    mocks.runFindMany.mockResolvedValue([{ id: 'run-1', userId: 'user-1', trigger: 'trial-start', entriesSeen: 0 }])
    mocks.moodEntryGetMany.mockResolvedValue([entry('e1', 'too short')])

    const result = await runTick()

    expect(mocks.getMemoryExtraction).not.toHaveBeenCalled()
    expect(result?.entriesSeen).toBe(1)
    expect(result?.factsWritten).toBe(0)
  })

  it('Given a substantial reflection, should call getMemoryExtraction and record a fact with the user\'s current lens', async () => {
    mocks.runFindMany.mockResolvedValue([{ id: 'run-1', userId: 'user-1', trigger: 'trial-start', entriesSeen: 0 }])
    mocks.moodEntryGetMany.mockResolvedValue([entry('e1', 'lost my job today and do not know what comes next')])

    const result = await runTick()

    expect(mocks.getMemoryExtraction).toHaveBeenCalledWith(
      { descriptor: 'restless', intensity: 3, reflection: 'lost my job today and do not know what comes next', writtenIn: 'en' },
      expect.anything(),
    )
    expect(mocks.memoryFactRecord).toHaveBeenCalledWith({
      userId: 'user-1',
      moodEntryId: 'e1',
      keywords: ['job loss'],
      moodSignal: 'heavy-and-holding',
      themes: ['work'],
      openThread: { label: 'losing the job', feeling: 'dread' },
      lens: 'gestalt',
    })
    expect(result?.factsWritten).toBe(1)
    expect(result?.runsCompleted).toBe(1)
  })

  it("Given a user whose language is Catalan, should name no language rather than tell the extractor Spanish", async () => {
    mocks.runFindMany.mockResolvedValue([{ id: 'run-1', userId: 'user-1', trigger: 'trial-start', entriesSeen: 0 }])
    mocks.moodEntryGetMany.mockResolvedValue([entry('e1', 'avui he deixat la feina i no sé què vindrà')])
    mocks.userGetUnique.mockResolvedValue({ ...premiumUser, language: 'ca' })

    await runTick()

    expect(mocks.getMemoryExtraction).toHaveBeenCalledWith(
      expect.objectContaining({ writtenIn: null }),
      expect.anything(),
    )
  })

  it('Given getMemoryExtraction returns null, should not record a fact but should still complete the run', async () => {
    mocks.runFindMany.mockResolvedValue([{ id: 'run-1', userId: 'user-1', trigger: 'trial-start', entriesSeen: 0 }])
    mocks.moodEntryGetMany.mockResolvedValue([entry('e1', 'a long enough reflection to try extraction on')])
    mocks.getMemoryExtraction.mockResolvedValue(null)

    const result = await runTick()

    expect(mocks.memoryFactRecord).not.toHaveBeenCalled()
    expect(result?.runsCompleted).toBe(1)
  })

  it('Given a RateLimitedError from the extraction call, should abort the whole tick, release the aborted run, and strand-release the untouched one (concern a)', async () => {
    mocks.runFindMany.mockResolvedValue([
      { id: 'run-1', userId: 'user-1', trigger: 'trial-start', entriesSeen: 0 },
      { id: 'run-2', userId: 'user-2', trigger: 'trial-start', entriesSeen: 0 },
    ])
    mocks.moodEntryGetMany.mockResolvedValue([entry('e1', 'a long enough reflection to try extraction on')])
    mocks.getMemoryExtraction.mockRejectedValue(new RateLimitedError())

    const result = await runTick()

    expect(result?.aborted).toBe(true)
    expect(result?.runsCompleted).toBe(0)
    expect(mocks.runUpdateMany).toHaveBeenCalledWith({
      where: { id: { in: ['run-1'] } },
      data: { claimedAt: null },
    })
    expect(mocks.runUpdateMany).toHaveBeenCalledWith({
      where: { id: { in: ['run-2'] } },
      data: { claimedAt: null },
    })
  })

  it('Given a non-rate-limit extraction error, should swallow it, log a warning, and keep going', async () => {
    const log = logStub()
    mocks.runFindMany.mockResolvedValue([{ id: 'run-1', userId: 'user-1', trigger: 'trial-start', entriesSeen: 0 }])
    mocks.moodEntryGetMany.mockResolvedValue([
      entry('e1', 'a long enough reflection to try extraction on'),
      entry('e2', 'another long enough reflection to try extraction on'),
    ])
    mocks.getMemoryExtraction.mockRejectedValueOnce(new Error('boom')).mockResolvedValueOnce({
      keywords: [],
      moodSignal: null,
      themes: [],
      openThread: null,
    })

    const result = await runTick(log)

    expect(log.warn).toHaveBeenCalled()
    expect(result?.entriesSeen).toBe(2)
    expect(result?.runsCompleted).toBe(1)
  })

  it('Given the per-tick extraction budget is exhausted, should release the run without completing it', async () => {
    process.env['MEMORY_BACKFILL_MAX_PER_TICK'] = '1'
    mocks.runFindMany.mockResolvedValue([{ id: 'run-1', userId: 'user-1', trigger: 'trial-start', entriesSeen: 0 }])
    mocks.moodEntryGetMany.mockResolvedValue([
      entry('e1', 'a long enough reflection to try extraction on'),
      entry('e2', 'another long enough reflection to try extraction on'),
    ])

    const result = await runTick()

    expect(result?.runsCompleted).toBe(0)
    expect(mocks.runUpdateMany).toHaveBeenCalledWith({
      where: { id: { in: ['run-1'] } },
      data: { claimedAt: null },
    })
  })

  it('Given multiple runs claimed but the budget runs out before the second is even started, should strand-release the untouched run (concern a)', async () => {
    process.env['MEMORY_BACKFILL_MAX_PER_TICK'] = '1'
    mocks.runFindMany.mockResolvedValue([
      { id: 'run-1', userId: 'user-1', trigger: 'trial-start', entriesSeen: 0 },
      { id: 'run-2', userId: 'user-2', trigger: 'trial-start', entriesSeen: 0 },
    ])
    mocks.moodEntryGetMany.mockResolvedValue([entry('e1', 'a long enough reflection to try extraction on')])

    await runTick()

    // run-1 consumed the entire tick budget and was released (not completed);
    // run-2 was claimed up front (claimRunsForTick) but never even reached by
    // the loop, so it must be strand-released too, not left to age out over
    // RUN_CLAIM_TTL_MS.
    expect(mocks.runUpdateMany).toHaveBeenCalledWith({
      where: { id: { in: ['run-1'] } },
      data: { claimedAt: null },
    })
    expect(mocks.runUpdateMany).toHaveBeenCalledWith({
      where: { id: { in: ['run-2'] } },
      data: { claimedAt: null },
    })
  })

  it('Given one run throws unexpectedly mid-processing (e.g. P2025 from a mid-tick account deletion), should log it, release its claim, and continue to the next run (concern b)', async () => {
    const log = logStub()
    mocks.runFindMany.mockResolvedValue([
      { id: 'run-1', userId: 'user-1', trigger: 'trial-start', entriesSeen: 0 },
      { id: 'run-2', userId: 'user-2', trigger: 'trial-start', entriesSeen: 0 },
    ])
    mocks.moodEntryGetMany.mockResolvedValue([entry('e1', 'a long enough reflection to try extraction on')])
    // A failure OUTSIDE the extraction try/catch -- e.g. the user row itself
    // vanishing mid-tick (P2025) -- must not be swallowed as "extraction
    // failed"; it has to escape processRun entirely for concern (b)'s guard
    // to be exercised.
    mocks.userGetUnique
      .mockRejectedValueOnce(
        new Prisma.PrismaClientKnownRequestError('An operation failed because it depends on one or more records that were required but not found.', {
          code: 'P2025',
          clientVersion: 'test',
        }),
      )
      .mockResolvedValue(premiumUser)

    const result = await runTick(log)

    expect(log.error).toHaveBeenCalledWith(
      expect.objectContaining({ event: 'memory_backfill.run_errored', runId: 'run-1' }),
      expect.any(String),
    )
    expect(mocks.runUpdateMany).toHaveBeenCalledWith({
      where: { id: { in: ['run-1'] } },
      data: { claimedAt: null },
    })
    // run-2 must still have been attempted -- the tick did not die.
    expect(result?.runsCompleted).toBe(1)
  })

  it('Given multiple runs, should claim at most MAX_USERS_PER_TICK (5) via findMany take', async () => {
    mocks.runFindMany.mockResolvedValue([])

    await runTick()

    expect(mocks.runFindMany).toHaveBeenCalledWith(
      expect.objectContaining({ take: 5, orderBy: { startedAt: 'asc' } }),
    )
  })

  it('Given B13, should never import or reference the daily/weekly dispatch use-cases', async () => {
    const source = await import('node:fs/promises').then((fs) =>
      fs.readFile(new URL('./memory-backfill.ts', import.meta.url), 'utf-8'),
    )
    expect(source).not.toMatch(/dispatch-(insight|weekly|horoscope|natal-story|pattern)/)
  })
})

describe('[runMemoryBackfillTick] per-run entries ceiling (V2/V3)', () => {
  // A faithful in-memory simulation of one MemoryBackfillRun row plus its
  // candidate MoodEntry pool, driven entirely through the same mocks the
  // real runner calls -- so the ceiling behavior is proven against the
  // runner's actual claim/release/progress wiring across consecutive ticks,
  // not asserted against an isolated unit.
  type FakeRun = {
    id: string
    userId: string
    trigger: string
    entriesSeen: number
    factsWritten: number
    claimedAt: Date | null
    completedAt: Date | null
  }
  type FakeEntry = { id: string; descriptor: string; intensity: number; reflection: string; hasFact: boolean }

  let run: FakeRun
  let pool: FakeEntry[]

  const wirePool = (size: number): void => {
    pool = Array.from({ length: size }, (_, index) => ({
      id: `e${index}`,
      descriptor: 'restless',
      intensity: 3,
      reflection: 'a long enough reflection to try extraction on',
      hasFact: false,
    }))
  }

  beforeEach(() => {
    vi.useFakeTimers()
    vi.setSystemTime(NOW)
    vi.clearAllMocks()
    delete process.env['MEMORY_BACKFILL_MAX_PER_TICK']

    run = {
      id: 'run-1',
      userId: 'user-1',
      trigger: 'trial-start',
      entriesSeen: 0,
      factsWritten: 0,
      claimedAt: null,
      completedAt: null,
    }
    wirePool(0)

    mocks.oneOffRunUpdateMany.mockResolvedValue({ count: 1 })
    mocks.oneOffRunCreate.mockResolvedValue({ id: 'memory-backfill-lock' })

    mocks.runFindMany.mockImplementation(async () => {
      if (run.completedAt !== null || run.claimedAt !== null) return []
      return [{ id: run.id, userId: run.userId, trigger: run.trigger, entriesSeen: run.entriesSeen }]
    })
    mocks.runUpdateMany.mockImplementation(
      async ({ data }: { data: { claimedAt?: Date | null; completedAt?: Date } }) => {
        if ('claimedAt' in data) run.claimedAt = data.claimedAt ?? null
        if ('completedAt' in data) run.completedAt = data.completedAt ?? null
        return { count: 1 }
      },
    )
    mocks.runUpdate.mockImplementation(
      async ({ data }: { data: { entriesSeen: { increment: number }; factsWritten: { increment: number } } }) => {
        run.entriesSeen += data.entriesSeen.increment
        run.factsWritten += data.factsWritten.increment
        return {}
      },
    )
    mocks.moodEntryGetMany.mockImplementation(async ({ take }: { take: number }) => {
      const available = pool.filter((candidate) => !candidate.hasFact)
      return available.slice(0, take).map(({ hasFact: _hasFact, ...rest }) => rest)
    })
    mocks.memoryFactRecord.mockImplementation(async ({ moodEntryId }: { moodEntryId: string }) => {
      const found = pool.find((candidate) => candidate.id === moodEntryId)
      if (found) found.hasFact = true
      return {}
    })
    mocks.userGetUnique.mockResolvedValue(premiumUser)
  })

  afterEach(() => {
    vi.useRealTimers()
    if (originalEnv === undefined) delete process.env['MEMORY_BACKFILL_MAX_PER_TICK']
    else process.env['MEMORY_BACKFILL_MAX_PER_TICK'] = originalEnv
  })

  const runTick = async (log: FastifyBaseLogger = logStub()) => {
    const pending = runMemoryBackfillTick(log)
    await vi.runAllTimersAsync()
    return pending
  }

  it('Given 60 real candidates all succeeding, should attempt exactly 40 (the ceiling) then complete, never touching the remaining 20', async () => {
    wirePool(60)
    mocks.getMemoryExtraction.mockResolvedValue({
      keywords: [],
      moodSignal: null,
      themes: [],
      openThread: null,
    })

    // Two ticks: 20/tick (default budget) x 2 = 40, the ceiling.
    const first = await runTick()
    expect(first?.runsCompleted).toBe(0)
    expect(run.entriesSeen).toBe(20)

    const second = await runTick()
    expect(second?.runsCompleted).toBe(1)
    expect(run.entriesSeen).toBe(MEMORY_BACKFILL_MAX_ENTRIES)
    expect(run.completedAt).not.toBeNull()

    const untouched = pool.filter((candidate) => !candidate.hasFact)
    expect(untouched).toHaveLength(20)
  })

  it('Given a run that finishes, should leave claimedAt null so the column only ever reads as a live hold', async () => {
    wirePool(3)
    mocks.getMemoryExtraction.mockResolvedValue({
      keywords: [],
      moodSignal: null,
      themes: [],
      openThread: null,
    })

    await runTick()

    expect(run.completedAt).not.toBeNull()
    expect(run.claimedAt).toBeNull()
  })

  it('Given extraction returning null for every candidate, should still converge and complete at the ceiling, never looping forever (V3)', async () => {
    wirePool(50)
    mocks.getMemoryExtraction.mockResolvedValue(null)

    const first = await runTick()
    expect(first?.runsCompleted).toBe(0)
    expect(run.entriesSeen).toBe(20)
    expect(run.completedAt).toBeNull()

    const second = await runTick()
    expect(second?.runsCompleted).toBe(1)
    expect(run.entriesSeen).toBe(MEMORY_BACKFILL_MAX_ENTRIES)
    expect(run.completedAt).not.toBeNull()
    expect(run.factsWritten).toBe(0)

    // A third tick must find nothing left to claim -- the run is done, not
    // silently re-queued.
    const third = await runTick()
    expect(third).toEqual({ runsCompleted: 0, entriesSeen: 0, factsWritten: 0, aborted: false })
  })

  it('Given fewer real candidates than the ceiling, should complete as soon as candidates are drained, not wait for the ceiling', async () => {
    wirePool(5)
    mocks.getMemoryExtraction.mockResolvedValue({
      keywords: [],
      moodSignal: null,
      themes: [],
      openThread: null,
    })

    const result = await runTick()

    expect(result?.runsCompleted).toBe(1)
    expect(run.entriesSeen).toBe(5)
    expect(run.completedAt).not.toBeNull()
  })
})

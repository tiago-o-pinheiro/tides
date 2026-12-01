import { describe, it, expect, vi, beforeEach } from 'vitest'
import { Prisma } from '@prisma/client'
import { runSafetyFlagBackfillIfPending } from './backfill-safety-flags-runner'

const mocks = vi.hoisted(() => ({
  oneOffRunFindUnique: vi.fn(),
  oneOffRunCreate: vi.fn(),
  oneOffRunUpsert: vi.fn(),
  moodEntryFindMany: vi.fn(),
  moodEntryUpdate: vi.fn(),
  screenSelfHarm: vi.fn(),
}))

vi.mock('../services/db/prisma', () => ({
  prisma: {
    oneOffRun: {
      findUnique: mocks.oneOffRunFindUnique,
      create: mocks.oneOffRunCreate,
      upsert: mocks.oneOffRunUpsert,
    },
    moodEntry: {
      findMany: mocks.moodEntryFindMany,
      update: mocks.moodEntryUpdate,
    },
  },
}))

vi.mock('../services/ai/moderation-client', () => ({
  screenSelfHarm: mocks.screenSelfHarm,
}))

const uniqueConstraintError = (): Prisma.PrismaClientKnownRequestError =>
  new Prisma.PrismaClientKnownRequestError('Unique constraint failed', {
    code: 'P2002',
    clientVersion: 'test',
  })

const entry = (id: string, reflection: string) => ({
  id,
  reflection,
  safetyFlag: false,
})

describe('[runSafetyFlagBackfillIfPending]', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    mocks.moodEntryFindMany.mockResolvedValue([])
    mocks.screenSelfHarm.mockResolvedValue(false)
    mocks.oneOffRunCreate.mockResolvedValue({ id: 'backfill-safety-flags' })
    mocks.oneOffRunUpsert.mockResolvedValue({ id: 'backfill-safety-flags' })
  })

  it('Given a completed marker, should skip without scanning', async () => {
    mocks.oneOffRunFindUnique.mockResolvedValue({
      id: 'backfill-safety-flags',
      completedAt: new Date('2026-07-23T00:00:00Z'),
    })

    const summary = await runSafetyFlagBackfillIfPending()

    expect(summary).toBeNull()
    expect(mocks.oneOffRunCreate).not.toHaveBeenCalled()
    expect(mocks.moodEntryFindMany).not.toHaveBeenCalled()
    expect(mocks.oneOffRunUpsert).not.toHaveBeenCalled()
  })

  it('Given no marker, should claim it, run the loop, and complete the marker', async () => {
    mocks.oneOffRunFindUnique.mockResolvedValue(null)
    mocks.moodEntryFindMany.mockResolvedValueOnce([
      entry('e1', 'a heavy day'),
      entry('e2', '   '),
    ])
    mocks.screenSelfHarm.mockResolvedValueOnce(true)

    const summary = await runSafetyFlagBackfillIfPending()

    expect(mocks.oneOffRunCreate).toHaveBeenCalledWith({
      data: { id: 'backfill-safety-flags' },
    })
    expect(mocks.screenSelfHarm).toHaveBeenCalledTimes(1)
    expect(mocks.moodEntryUpdate).toHaveBeenCalledWith({
      where: { id: 'e1' },
      data: { safetyFlag: true },
    })
    expect(mocks.oneOffRunUpsert).toHaveBeenCalledWith({
      where: { id: 'backfill-safety-flags' },
      create: { id: 'backfill-safety-flags', completedAt: expect.any(Date) },
      update: { completedAt: expect.any(Date) },
    })
    expect(summary).toEqual({ scanned: 1, flagged: 1, skipped: 1 })
  })

  it('Given a claimed-but-incomplete marker, should re-run the loop and complete it', async () => {
    mocks.oneOffRunFindUnique.mockResolvedValue({
      id: 'backfill-safety-flags',
      completedAt: null,
    })
    mocks.moodEntryFindMany.mockResolvedValueOnce([entry('e3', 'restless night')])

    const summary = await runSafetyFlagBackfillIfPending()

    expect(mocks.oneOffRunCreate).not.toHaveBeenCalled()
    expect(mocks.screenSelfHarm).toHaveBeenCalledTimes(1)
    expect(mocks.oneOffRunUpsert).toHaveBeenCalledTimes(1)
    expect(summary).toEqual({ scanned: 1, flagged: 0, skipped: 0 })
  })

  it('Given a unique-constraint failure on claim, should treat the run as claimed elsewhere and skip', async () => {
    mocks.oneOffRunFindUnique.mockResolvedValue(null)
    mocks.oneOffRunCreate.mockRejectedValueOnce(uniqueConstraintError())

    const summary = await runSafetyFlagBackfillIfPending()

    expect(summary).toBeNull()
    expect(mocks.moodEntryFindMany).not.toHaveBeenCalled()
    expect(mocks.oneOffRunUpsert).not.toHaveBeenCalled()
  })

  it('Given a non-unique-constraint failure on claim, should rethrow', async () => {
    mocks.oneOffRunFindUnique.mockResolvedValue(null)
    mocks.oneOffRunCreate.mockRejectedValueOnce(new Error('connection lost'))

    await expect(runSafetyFlagBackfillIfPending()).rejects.toThrow('connection lost')
    expect(mocks.moodEntryFindMany).not.toHaveBeenCalled()
  })

  it('Given force, should run despite a completed marker and re-complete it', async () => {
    mocks.oneOffRunFindUnique.mockResolvedValue({
      id: 'backfill-safety-flags',
      completedAt: new Date('2026-07-23T00:00:00Z'),
    })
    mocks.moodEntryFindMany.mockResolvedValueOnce([entry('e4', 'a calm day')])

    const summary = await runSafetyFlagBackfillIfPending({ force: true })

    expect(mocks.oneOffRunFindUnique).not.toHaveBeenCalled()
    expect(mocks.oneOffRunCreate).not.toHaveBeenCalled()
    expect(mocks.screenSelfHarm).toHaveBeenCalledTimes(1)
    expect(mocks.oneOffRunUpsert).toHaveBeenCalledTimes(1)
    expect(summary).toEqual({ scanned: 1, flagged: 0, skipped: 0 })
  })

  it('Given a run, should never select entries belonging to a user with AI reflections off', async () => {
    mocks.oneOffRunFindUnique.mockResolvedValue(null)

    await runSafetyFlagBackfillIfPending()

    expect(mocks.moodEntryFindMany.mock.calls[0]?.[0].where).toMatchObject({
      user: { aiReflectionsEnabled: true },
    })
  })
})

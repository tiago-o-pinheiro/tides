import { Prisma } from '@prisma/client'
import { describe, expect, it, vi } from 'vitest'
import { ThreadChoiceRepository } from './thread-choice.repository'

type Row = {
  userId: string
  moodEntryId: string
  label: string
  chosenAt: Date | null
  declinedAt: Date | null
  droppedAt: Date | null
  activeFor: string | null
}

const uniqueViolation = () =>
  new Prisma.PrismaClientKnownRequestError('unique', { code: 'P2002', clientVersion: 'test' })

const fakeStore = () => {
  const rows: Row[] = []
  const tx = {
    threadChoice: {
      updateMany: async ({ where, data }: { where: { activeFor: string; NOT: { moodEntryId: string } }; data: { activeFor: null } }) => {
        const hit = rows.filter((r) => r.activeFor === where.activeFor && r.moodEntryId !== where.NOT.moodEntryId)
        hit.forEach((r) => Object.assign(r, data))
        return { count: hit.length }
      },
      upsert: async ({ where, create, update }: { where: { moodEntryId: string }; create: Row; update: Partial<Row> }) => {
        const existing = rows.find((r) => r.moodEntryId === where.moodEntryId)
        const next = existing ? { ...existing, ...update } : { ...create, declinedAt: null, droppedAt: null }
        if (next.activeFor !== null && rows.some((r) => r !== existing && r.activeFor === next.activeFor)) {
          throw uniqueViolation()
        }
        if (existing) Object.assign(existing, next)
        else rows.push(next as Row)
        return next
      },
    },
  }
  return { rows, tx }
}

const repositoryOver = (tx: unknown) => {
  const repository = new ThreadChoiceRepository()
  vi.spyOn(repository, 'transaction').mockImplementation((fn) => fn(tx as never))
  return repository
}

const NOW = new Date('2026-10-27T10:00:00.000Z')

describe('[ThreadChoiceRepository]', () => {
  it('Given two keeps for different entries, should leave exactly one active thread', async () => {
    const { rows, tx } = fakeStore()
    const repository = repositoryOver(tx)

    await repository.keep('user-1', 'entry-1', 'the move', NOW)
    await repository.keep('user-1', 'entry-2', 'the job', NOW)

    expect(rows.filter((r) => r.activeFor === 'user-1').map((r) => r.moodEntryId)).toEqual(['entry-2'])
  })

  it('Given the unique index rejects the first attempt in a race, should retry once and succeed', async () => {
    const { tx } = fakeStore()
    const repository = new ThreadChoiceRepository()
    const attempts = vi
      .spyOn(repository, 'transaction')
      .mockRejectedValueOnce(uniqueViolation())
      .mockImplementation((fn) => fn(tx as never))

    await expect(repository.keep('user-1', 'entry-1', 'the move', NOW)).resolves.toMatchObject({
      moodEntryId: 'entry-1',
    })
    expect(attempts).toHaveBeenCalledTimes(2)
  })

  it('Given the unique index keeps rejecting, should surface the error after the second attempt', async () => {
    const repository = new ThreadChoiceRepository()
    const attempts = vi.spyOn(repository, 'transaction').mockRejectedValue(uniqueViolation())

    await expect(repository.keep('user-1', 'entry-1', 'the move', NOW)).rejects.toBeInstanceOf(
      Prisma.PrismaClientKnownRequestError,
    )
    expect(attempts).toHaveBeenCalledTimes(2)
  })

  it('Given a kept lookup, should scope it to the active, undropped, unresumed, unflagged thread chosen since the cutoff', async () => {
    const repository = new ThreadChoiceRepository()
    const getOne = vi.spyOn(repository, 'getOne').mockResolvedValue(null)
    const cutoff = new Date('2026-10-13T10:00:00.000Z')

    await repository.findKept('user-1', cutoff)

    expect(getOne.mock.calls[0]?.[0]).toMatchObject({
      where: {
        userId: 'user-1',
        activeFor: 'user-1',
        droppedAt: null,
        resumedAt: null,
        chosenAt: { gte: cutoff },
        moodEntry: { safetyFlag: false },
      },
    })
  })

  it('Given an active lookup, should exclude a thread whose source entry is flagged', async () => {
    const repository = new ThreadChoiceRepository()
    const getOne = vi.spyOn(repository, 'getOne').mockResolvedValue(null)

    await repository.findActive('user-1', 'thread-1')

    expect(getOne.mock.calls[0]?.[0]).toMatchObject({
      where: {
        id: 'thread-1',
        userId: 'user-1',
        activeFor: 'user-1',
        droppedAt: null,
        resumedAt: null,
        moodEntry: { safetyFlag: false },
      },
    })
  })

  it('Given marking a thread resumed, should refuse a thread whose source entry is flagged', async () => {
    const repository = new ThreadChoiceRepository()
    const updateMany = vi.spyOn(repository, 'updateMany').mockResolvedValue({ count: 0 })

    await repository.markResumed('user-1', 'thread-1', 'entry-2', NOW)

    expect(updateMany.mock.calls[0]?.[0]).toMatchObject({
      where: { id: 'thread-1', userId: 'user-1', moodEntry: { safetyFlag: false } },
    })
  })
})

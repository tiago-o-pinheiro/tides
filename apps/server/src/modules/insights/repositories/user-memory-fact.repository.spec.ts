import { describe, expect, it, vi } from 'vitest'
import { UserMemoryFactRepository } from './user-memory-fact.repository'

const stubTransaction = (repository: UserMemoryFactRepository) => {
  const upsert = vi.fn(async () => ({}))
  const tx = {
    $queryRaw: vi.fn(async () => []),
    labelMention: { findMany: vi.fn(async () => []) },
    userMemoryFact: { upsert },
  }
  vi.spyOn(repository, 'transaction').mockImplementation((async (work: (client: unknown) => Promise<unknown>) =>
    work(tx)) as unknown as typeof repository.transaction)
  return { mock: { calls: upsert.mock.calls as unknown as Array<[unknown]> } }
}

describe('[UserMemoryFactRepository]', () => {
  it('Given lens: cbt, record should include it in both the create and update payloads', async () => {
    const repository = new UserMemoryFactRepository()
    const upsertSpy = stubTransaction(repository)

    await repository.recordWithoutRemovedThemes({
      userId: 'user-1',
      moodEntryId: 'entry-1',
      keywords: ['sleep'],
      moodSignal: 'steady-and-quiet',
      themes: ['sleep'],
      openThread: { label: 'the deadline', feeling: 'dread' },
      lens: 'cbt',
    })

    expect(upsertSpy.mock.calls).toHaveLength(1)
    const call = upsertSpy.mock.calls[0]?.[0] as {
      where: { moodEntryId: string }
      create: Record<string, unknown>
      update: Record<string, unknown>
    }
    expect(call.create.lens).toBe('cbt')
    expect(call.update.lens).toBe('cbt')
  })

  it('Given a fact for a mood entry, record should call upsert with where: { moodEntryId } and an update payload that omits userId, moodEntryId, and createdAt', async () => {
    const repository = new UserMemoryFactRepository()
    const upsertSpy = stubTransaction(repository)

    await repository.recordWithoutRemovedThemes({
      userId: 'user-1',
      moodEntryId: 'entry-1',
      keywords: ['sleep'],
      moodSignal: 'steady-and-quiet',
      themes: ['sleep'],
      openThread: { label: 'the deadline', feeling: 'dread' },
      lens: 'gestalt',
    })

    expect(upsertSpy.mock.calls).toHaveLength(1)
    const call = upsertSpy.mock.calls[0]?.[0] as {
      where: { moodEntryId: string }
      update: Record<string, unknown>
    }
    expect(call.where).toEqual({ moodEntryId: 'entry-1' })
    expect(Object.keys(call.update).sort()).toEqual(
      ['keywords', 'moodSignal', 'openThread', 'themes', 'lens', 'sourceTextHash'].sort(),
    )
  })

  it('Given a second record for the same moodEntryId, should issue an upsert (not a create)', async () => {
    const repository = new UserMemoryFactRepository()
    const upsertSpy = stubTransaction(repository)
    const createSpy = vi.spyOn(repository, 'create')

    await repository.recordWithoutRemovedThemes({
      userId: 'user-1',
      moodEntryId: 'entry-1',
      keywords: [],
      moodSignal: null,
      themes: [],
      openThread: null,
      lens: 'gestalt',
    })
    await repository.recordWithoutRemovedThemes({
      userId: 'user-1',
      moodEntryId: 'entry-1',
      keywords: ['work'],
      moodSignal: 'heavy-and-holding',
      themes: ['work'],
      openThread: null,
      lens: 'gestalt',
    })

    expect(upsertSpy.mock.calls).toHaveLength(2)
    expect(createSpy).not.toHaveBeenCalled()
  })

  it('Given a regenerate under a switched lens, should upsert the current lens in the update payload', async () => {
    const repository = new UserMemoryFactRepository()
    const upsertSpy = stubTransaction(repository)

    await repository.recordWithoutRemovedThemes({
      userId: 'user-1',
      moodEntryId: 'entry-1',
      keywords: ['sleep'],
      moodSignal: 'steady-and-quiet',
      themes: [],
      openThread: null,
      lens: 'gestalt',
    })
    await repository.recordWithoutRemovedThemes({
      userId: 'user-1',
      moodEntryId: 'entry-1',
      keywords: ['sleep'],
      moodSignal: 'steady-and-quiet',
      themes: [],
      openThread: null,
      lens: 'cbt',
    })

    const secondCall = upsertSpy.mock.calls[1]?.[0] as { update: Record<string, unknown> }
    expect(secondCall.update.lens).toBe('cbt')
  })

  it('recentForUser should query with the [userId, createdAt desc] shape, a take, and the moodEntry.capturedAt include', async () => {
    const repository = new UserMemoryFactRepository()
    const getManySpy = vi.spyOn(repository, 'getMany').mockResolvedValue([])

    const since = new Date('2026-07-01T00:00:00.000Z')
    await repository.recentForUser('user-1', since, 60)

    expect(getManySpy).toHaveBeenCalledWith({
      where: { userId: 'user-1', createdAt: { gte: since } },
      orderBy: { createdAt: 'desc' },
      take: 60,
      include: { moodEntry: { select: { capturedAt: true } } },
    })
  })
})

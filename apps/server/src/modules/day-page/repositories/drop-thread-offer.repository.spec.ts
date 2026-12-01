import { describe, expect, it, vi } from 'vitest'
import { ThreadChoiceRepository } from './thread-choice.repository'

const now = new Date('2026-10-29T12:00:00Z')

describe('[offer tombstone persistence]', () => {
  it.each([null, new Date('2026-10-28T12:00:00Z')])('clears the active slot while preserving any first dropped instant: %s', async (droppedAt) => {
    const upsert = vi.fn().mockResolvedValue({ id: 't', droppedAt })
    const update = vi.fn()
    const repository = new ThreadChoiceRepository()
    vi.spyOn(repository, 'transaction').mockImplementation((execute) => execute({ threadChoice: { upsert, update } } as never))

    await repository.dropOffer('owner', 'e', 'the move', now)

    expect(upsert).toHaveBeenCalledExactlyOnceWith({
      where: { moodEntryId: 'e' },
      create: { userId: 'owner', moodEntryId: 'e', label: 'the move', droppedAt: now },
      update: { activeFor: null },
    })
    if (droppedAt === null) {
      expect(update).toHaveBeenCalledExactlyOnceWith({ where: { id: 't' }, data: { droppedAt: now, activeFor: null } })
    } else {
      expect(update).not.toHaveBeenCalled()
    }
  })
})

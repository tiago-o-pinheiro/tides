import { describe, it, expect, vi } from 'vitest'
import { InsightItemRepository } from './insight-item.repository'

describe('[InsightItemRepository]', () => {
  it('Given findActiveSince, should order by createdAt then id so batched rows (shared createdAt) read back in insert order', async () => {
    const repository = new InsightItemRepository()
    const getManySpy = vi.spyOn(repository, 'getMany').mockResolvedValue([])

    const since = new Date('2026-07-01T00:00:00.000Z')
    await repository.findActiveSince('user-123', since, 'en')

    expect(getManySpy).toHaveBeenCalledTimes(1)
    expect(getManySpy).toHaveBeenCalledWith({
      where: {
        userId: 'user-123',
        cadence: 'daily',
        source: 'canned',
        moodEntryId: null,
        locale: 'en',
        createdAt: { gte: since },
      },
      orderBy: [{ createdAt: 'asc' }, { id: 'asc' }],
    })
  })
})

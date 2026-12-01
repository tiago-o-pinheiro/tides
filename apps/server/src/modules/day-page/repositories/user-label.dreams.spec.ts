import { describe, expect, it, vi } from 'vitest'
import { UserLabelRepository } from './user-label.repository'
describe('known person/place forms from both sources', () => {
  it('ORs live non-flagged dreams into days, retaining the 40 cap and recency order', async () => {
    const repository = new UserLabelRepository()
    const read = vi
      .spyOn(repository, 'getMany')
      .mockResolvedValue([{ display: 'Ana' }, { display: 'Lisboa' }] as never)
    expect(await repository.knownNames('owner')).toEqual(['Ana', 'Lisboa'])
    expect(read).toHaveBeenCalledExactlyOnceWith({
      where: {
        userId: 'owner',
        kind: { in: ['person', 'place'] },
        display: { not: null },
        OR: [
          {
            mentions: {
              some: { removedAt: null, staleAt: null, moodEntry: { safetyFlag: false } },
            },
          },
          {
            dreamMentions: {
              some: {
                removedAt: null,
                staleAt: null,
                dreamEntry: { OR: [{ safetyFlag: false }, { safetyFlag: null }] },
              },
            },
          },
        ],
      },
      orderBy: { lastSeenAt: 'desc' },
      take: 40,
      select: { display: true },
    })
  })
})

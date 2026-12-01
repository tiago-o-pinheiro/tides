import { describe, expect, it, vi } from 'vitest'

const spies = vi.hoisted(() => ({
  getMany: vi.fn(),
  updateMany: vi.fn(),
  deleteMany: vi.fn(),
}))

vi.mock('../repositories/essay-state.repository', () => ({
  EssayStateRepository: class {
    getMany = spies.getMany
    updateMany = spies.updateMany
    deleteMany = spies.deleteMany
  },
}))

import { GetEssayStatesUseCase, RELEASE_RETENTION_DAYS } from './get-essay-states.use-case'

describe('[GetEssayStatesUseCase]', () => {
  it('Given states, should ask for every row that holds a pin, a dismissal or a release', async () => {
    spies.getMany.mockResolvedValue([])

    await new GetEssayStatesUseCase().execute('user-1')

    expect(spies.getMany).toHaveBeenCalledWith({
      where: {
        userId: 'user-1',
        OR: [
          { pinnedAt: { not: null } },
          { dismissedAt: { not: null } },
          { releasedAt: { not: null } },
        ],
      },
      orderBy: { essayId: 'asc' },
    })
  })

  it('Given a released row, should answer its moment beside the others', async () => {
    spies.getMany.mockResolvedValue([
      {
        essayId: 'a',
        pinnedAt: null,
        dismissedAt: null,
        releasedAt: new Date('2026-10-07T10:00:00.000Z'),
      },
    ])

    expect(await new GetEssayStatesUseCase().execute('user-1')).toEqual({
      states: [
        { essayId: 'a', pinnedAt: null, dismissedAt: null, releasedAt: '2026-10-07T10:00:00.000Z' },
      ],
    })
  })

  it('Given eight days of retention, should clear releases older than exactly that, then drop empty rows', async () => {
    spies.getMany.mockResolvedValue([])
    const now = new Date('2026-10-20T12:00:00.000Z')

    await new GetEssayStatesUseCase().execute('user-1', now)

    expect(RELEASE_RETENTION_DAYS).toBe(8)
    expect(spies.updateMany).toHaveBeenCalledWith({
      where: { userId: 'user-1', releasedAt: { lt: new Date('2026-10-12T12:00:00.000Z') } },
      data: { releasedAt: null },
    })
    expect(spies.deleteMany).toHaveBeenCalledWith({
      where: { userId: 'user-1', pinnedAt: null, dismissedAt: null, releasedAt: null },
    })
    expect(spies.updateMany.mock.invocationCallOrder[0]!).toBeLessThan(
      spies.deleteMany.mock.invocationCallOrder[0]!,
    )
    expect(spies.deleteMany.mock.invocationCallOrder[0]!).toBeLessThan(
      spies.getMany.mock.invocationCallOrder.at(-1)!,
    )
  })
})

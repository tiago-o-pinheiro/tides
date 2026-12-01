import { beforeEach, describe, expect, it, vi } from 'vitest'

const claimFindMany = vi.fn()
const claimGroupBy = vi.fn()
const hypothesisFindMany = vi.fn()

vi.mock('../../../services/db/prisma', () => ({
  prisma: {
    awarenessClaim: { findMany: claimFindMany, groupBy: claimGroupBy },
    awarenessHypothesis: { findMany: hypothesisFindMany },
  },
}))

const { ConfirmedObservationsRepository, CONFIRMED_KEYS_MAX } = await import('./confirmed-observations.repository')

beforeEach(() => {
  claimFindMany.mockReset().mockResolvedValue([])
  claimGroupBy.mockReset()
  hypothesisFindMany.mockReset().mockResolvedValue([])
})

describe('[ConfirmedObservationsRepository]', () => {
  it('Given no confirmed claim, should read no hypotheses and no claims', async () => {
    claimGroupBy.mockResolvedValue([])
    const repository = new ConfirmedObservationsRepository()

    expect(await repository.loadHypotheses('u1')).toEqual([])
    expect(await repository.loadClaims('u1')).toEqual([])
    expect(hypothesisFindMany).not.toHaveBeenCalled()
    expect(claimGroupBy).toHaveBeenCalledTimes(1)
    expect(claimFindMany).not.toHaveBeenCalled()
  })

  it('Given confirmed claims, should bound the key read and scope both reads to those keys', async () => {
    claimGroupBy.mockResolvedValue([{ hypothesisKey: 'k1' }, { hypothesisKey: 'k2' }])
    const repository = new ConfirmedObservationsRepository()

    await repository.loadHypotheses('u1')
    await repository.loadClaims('u1')

    const keyQuery = claimGroupBy.mock.calls[0]![0]
    expect(keyQuery).toMatchObject({
      by: ['hypothesisKey'],
      where: { userId: 'u1', verdict: 'confirm' },
      orderBy: [{ _max: { at: 'desc' } }, { hypothesisKey: 'asc' }],
      take: CONFIRMED_KEYS_MAX,
    })
    expect(keyQuery).not.toHaveProperty('distinct')
    expect(hypothesisFindMany.mock.calls[0]![0]).toMatchObject({ where: { userId: 'u1', key: { in: ['k1', 'k2'] } }, take: expect.any(Number) })
    expect(claimFindMany.mock.calls[0]![0]).toMatchObject({ where: { userId: 'u1', hypothesisKey: { in: ['k1', 'k2'] } }, take: expect.any(Number) })
  })

  it('Given a later undo or rejection on a confirmed key, should still load it so the engine resolves the verdict', async () => {
    claimGroupBy.mockResolvedValue([{ hypothesisKey: 'k1' }])
    claimFindMany.mockResolvedValue([
      { id: 'c3', userId: 'u1', hypothesisKey: 'k1', verdict: 'reject', actor: 'user', at: new Date('2026-10-03T00:00:00Z') },
      { id: 'c2', userId: 'u1', hypothesisKey: 'k1', verdict: 'undo', actor: 'user', at: new Date('2026-10-02T00:00:00Z') },
      { id: 'c1', userId: 'u1', hypothesisKey: 'k1', verdict: 'confirm', actor: 'user', at: new Date('2026-10-01T00:00:00Z') },
    ])
    const claims = await new ConfirmedObservationsRepository().loadClaims('u1')

    expect(claimFindMany.mock.calls[0]![0].where).not.toHaveProperty('verdict')
    expect(claims.map((claim) => claim.verdict)).toEqual(['confirm', 'undo', 'reject'])
  })
})

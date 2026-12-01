import { beforeEach, describe, expect, it, vi } from 'vitest'

const mocks = vi.hoisted(() => {
  const order: string[] = []
  const table = (name: string) => ({
    deleteMany: vi.fn(async () => {
      order.push(name)
    }),
  })
  return {
    order,
    hypothesis: table('hypothesis'),
    evidence: table('evidence'),
    claim: table('claim'),
    opportunity: table('opportunity'),
    state: table('state'),
    transaction: vi.fn(),
    executeRaw: vi.fn(async (_statement: unknown) => 0),
  }
})

vi.mock('../../../services/db/prisma', () => ({
  prisma: {
    awarenessHypothesis: mocks.hypothesis,
    awarenessEvidence: mocks.evidence,
    awarenessClaim: mocks.claim,
    awarenessOpportunity: mocks.opportunity,
    awarenessState: mocks.state,
    $transaction: mocks.transaction,
    $executeRaw: mocks.executeRaw,
  },
}))

const { PrismaAwarenessRetentionRepository } = await import('./awareness-retention.repository')

const tx = { awarenessHypothesis: mocks.hypothesis, awarenessEvidence: mocks.evidence, awarenessClaim: mocks.claim, awarenessOpportunity: mocks.opportunity, awarenessState: mocks.state }

beforeEach(() => {
  mocks.order.length = 0
  for (const table of [mocks.hypothesis, mocks.evidence, mocks.claim, mocks.opportunity, mocks.state]) table.deleteMany.mockClear()
  mocks.transaction.mockReset().mockImplementation(async (work: (client: typeof tx) => Promise<void>) => work(tx))
})

describe('[PrismaAwarenessRetentionRepository.eraseAll]', () => {
  it('Given a user, should delete all five tables for that user inside one transaction', async () => {
    await new PrismaAwarenessRetentionRepository().eraseAll('user-1')

    expect(mocks.transaction).toHaveBeenCalledTimes(1)
    for (const table of [mocks.hypothesis, mocks.evidence, mocks.claim, mocks.opportunity, mocks.state]) {
      expect(table.deleteMany).toHaveBeenCalledWith({ where: { userId: 'user-1' } })
    }
  })

  it('Given the foreign keys, should delete evidence before its hypotheses', async () => {
    await new PrismaAwarenessRetentionRepository().eraseAll('user-1')

    expect(mocks.order.indexOf('evidence')).toBeLessThan(mocks.order.indexOf('hypothesis'))
  })

  it('Given a failing delete, should reject so the caller can fail the request', async () => {
    mocks.opportunity.deleteMany.mockRejectedValueOnce(new Error('db down'))

    await expect(new PrismaAwarenessRetentionRepository().eraseAll('user-1')).rejects.toThrow('db down')
  })
})

describe('[PrismaAwarenessRetentionRepository.pruneClosedBefore]', () => {
  const cutoff = new Date('2026-04-21T12:00:00.000Z')

  it('Given a cutoff, should delete only that user closed records strictly older than it', async () => {
    await new PrismaAwarenessRetentionRepository().pruneClosedBefore('user-1', cutoff)

    expect(mocks.hypothesis.deleteMany).toHaveBeenCalledWith({ where: { userId: 'user-1', expiredAt: { lt: cutoff } } })
  })

  it('Given a cutoff, should delete only that user opportunity rows strictly older than it', async () => {
    await new PrismaAwarenessRetentionRepository().pruneClosedBefore('user-1', cutoff)

    expect(mocks.opportunity.deleteMany).toHaveBeenCalledWith({ where: { userId: 'user-1', createdAt: { lt: cutoff } } })
  })

  it('Given a prune, should never touch claims, state or evidence directly', async () => {
    await new PrismaAwarenessRetentionRepository().pruneClosedBefore('user-1', cutoff)

    expect(mocks.claim.deleteMany).not.toHaveBeenCalled()
    expect(mocks.state.deleteMany).not.toHaveBeenCalled()
    expect(mocks.evidence.deleteMany).not.toHaveBeenCalled()
  })
})

describe('[PrismaAwarenessRetentionRepository.pruneOrphanedClaims]', () => {
  const statement = async () => {
    mocks.executeRaw.mockClear()
    await new PrismaAwarenessRetentionRepository().pruneOrphanedClaims('user-1')
    return mocks.executeRaw.mock.calls[0]![0] as unknown as { strings: string[]; values: unknown[] }
  }

  it('Given a user, should issue one statement scoped to that user', async () => {
    const { values } = await statement()

    expect(mocks.executeRaw).toHaveBeenCalledTimes(1)
    expect(values).toEqual(['user-1'])
  })

  it('Given the statement, should delete only claims with no hypothesis row of the same user and key, whatever the verdict', async () => {
    const sql = (await statement()).strings.join('?').replace(/\s+/g, ' ')

    expect(sql).toContain('DELETE FROM "AwarenessClaim"')
    expect(sql).toContain('NOT EXISTS')
    expect(sql).toContain('hypothesis."userId" = claim."userId" AND hypothesis."key" = claim."hypothesisKey"')
    expect(sql).not.toContain('verdict')
  })
})

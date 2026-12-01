import type { Hypothesis } from '@tides/awareness-engine'
import { beforeEach, describe, expect, it, vi } from 'vitest'

const mocks = vi.hoisted(() => {
  const hypothesis = {
    findMany: vi.fn(),
    deleteMany: vi.fn(),
    upsert: vi.fn(),
  }
  const evidence = { deleteMany: vi.fn(), createMany: vi.fn() }
  const claim = { findMany: vi.fn(), create: vi.fn() }
  const transaction = vi.fn()
  return { hypothesis, evidence, claim, transaction }
})

vi.mock('../../../services/db/prisma', () => ({
  prisma: {
    awarenessHypothesis: mocks.hypothesis,
    awarenessEvidence: mocks.evidence,
    awarenessClaim: mocks.claim,
    $transaction: mocks.transaction,
  },
}))

const { PrismaAwarenessRepository } = await import('./awareness.repository')

const USER_ID = 'user-1'

const record = (overrides: Partial<Hypothesis> = {}): Hypothesis => ({
  id: 'shift:mood.weight:higher@2026-10-10T08:00:00.000Z',
  key: 'shift:mood.weight:higher',
  subject: 'shift:mood.weight',
  kind: 'shift',
  statementKey: 'hypothesis.shift.higher',
  params: { signal: 'mood.weight' },
  basedOn: ['a'],
  evidence: [
    { id: 'event:1', weight: 0.1 },
    { id: 'event:2', weight: 0.1 },
  ],
  confidence: {
    basis: 'log-odds',
    logit: 0.5,
    probability: 0.6,
    level: 'moderate',
    components: { prior: -0.8, evidence: 0.2, user: 0, conflict: 0, age: 0 },
  },
  support: 0.8,
  supportDay: '2026-10-10',
  unseenActiveDays: 0,
  contradictions: 0,
  validFrom: '2026-10-01T00:00:00.000Z',
  invalidAt: null,
  recordedAt: '2026-10-10T08:00:00.000Z',
  expiredAt: null,
  lastSeenAt: '2026-10-10T08:00:00.000Z',
  status: 'unverified',
  ...overrides,
})

const storedRow = (hypothesis: Hypothesis, overrides: Record<string, unknown> = {}) => ({
  recordId: hypothesis.id,
  key: hypothesis.key,
  subject: hypothesis.subject,
  kind: hypothesis.kind,
  statementKey: hypothesis.statementKey,
  params: hypothesis.params,
  basedOn: hypothesis.basedOn,
  confidence: hypothesis.confidence,
  support: hypothesis.support,
  supportDay: hypothesis.supportDay,
  unseenActiveDays: hypothesis.unseenActiveDays,
  contradictions: hypothesis.contradictions,
  status: hypothesis.status,
  validFrom: new Date(hypothesis.validFrom),
  invalidAt: null,
  recordedAt: new Date(hypothesis.recordedAt),
  expiredAt: null,
  lastSeenAt: new Date(hypothesis.lastSeenAt),
  evidence: hypothesis.evidence.map((entry) => ({ evidenceId: entry.id, weight: entry.weight })),
  ...overrides,
})

beforeEach(() => {
  for (const delegate of [mocks.hypothesis, mocks.evidence, mocks.claim]) {
    for (const fn of Object.values(delegate)) fn.mockReset()
  }
  mocks.transaction.mockReset().mockImplementation(async (fn: (tx: unknown) => Promise<unknown>) =>
    fn({
      awarenessHypothesis: mocks.hypothesis,
      awarenessEvidence: mocks.evidence,
      awarenessClaim: mocks.claim,
    }),
  )
})

describe('[PrismaAwarenessRepository] saveHypotheses', () => {
  it('Given a save, should issue exactly one transaction', async () => {
    mocks.hypothesis.upsert.mockResolvedValue({ id: 'db-1', evidence: [] })

    await new PrismaAwarenessRepository().saveHypotheses(USER_ID, {
      upserted: [record()],
      removedIds: ['gone@x'],
    })

    expect(mocks.transaction).toHaveBeenCalledTimes(1)
  })

  it('Given removed ids, should delete them by user and recordId', async () => {
    await new PrismaAwarenessRepository().saveHypotheses(USER_ID, {
      upserted: [],
      removedIds: ['a@x', 'b@x'],
    })

    expect(mocks.hypothesis.deleteMany).toHaveBeenCalledWith({
      where: { userId: USER_ID, recordId: { in: ['a@x', 'b@x'] } },
    })
  })

  it('Given no removed ids, should not issue a delete', async () => {
    await new PrismaAwarenessRepository().saveHypotheses(USER_ID, { upserted: [], removedIds: [] })

    expect(mocks.hypothesis.deleteMany).not.toHaveBeenCalled()
  })

  it('Given an upsert, should key it by user and recordId and carry every field', async () => {
    const hypothesis = record()
    mocks.hypothesis.upsert.mockResolvedValue({ id: 'db-1', evidence: [] })

    await new PrismaAwarenessRepository().saveHypotheses(USER_ID, {
      upserted: [hypothesis],
      removedIds: [],
    })

    const call = mocks.hypothesis.upsert.mock.calls[0]?.[0]
    expect(call.where).toEqual({ userId_recordId: { userId: USER_ID, recordId: hypothesis.id } })
    expect(call.create.userId).toBe(USER_ID)
    expect(call.create.recordId).toBe(hypothesis.id)
    expect(call.update).not.toHaveProperty('userId')
    expect(call.update.support).toBe(0.8)
    expect(call.update.validFrom).toEqual(new Date(hypothesis.validFrom))
    expect(call.update.expiredAt).toBeNull()
  })

  it('Given stored evidence, should delete only the dropped ids and insert only the new ones', async () => {
    mocks.hypothesis.upsert.mockResolvedValue({
      id: 'db-1',
      evidence: [{ evidenceId: 'event:1' }, { evidenceId: 'event:old' }],
    })

    await new PrismaAwarenessRepository().saveHypotheses(USER_ID, {
      upserted: [record()],
      removedIds: [],
    })

    expect(mocks.evidence.deleteMany).toHaveBeenCalledWith({
      where: { userId: USER_ID, hypothesisId: 'db-1', evidenceId: { notIn: ['event:1', 'event:2'] } },
    })
    expect(mocks.evidence.createMany).toHaveBeenCalledWith({
      data: [{ userId: USER_ID, hypothesisId: 'db-1', evidenceId: 'event:2', weight: 0.1 }],
      skipDuplicates: true,
    })
  })

  it('Given every evidence id already stored, should insert nothing', async () => {
    mocks.hypothesis.upsert.mockResolvedValue({
      id: 'db-1',
      evidence: [{ evidenceId: 'event:1' }, { evidenceId: 'event:2' }],
    })

    await new PrismaAwarenessRepository().saveHypotheses(USER_ID, {
      upserted: [record()],
      removedIds: [],
    })

    expect(mocks.evidence.createMany).not.toHaveBeenCalled()
  })

  it('Given any save, should scope every where clause by the user', async () => {
    mocks.hypothesis.upsert.mockResolvedValue({ id: 'db-1', evidence: [] })

    await new PrismaAwarenessRepository().saveHypotheses(USER_ID, {
      upserted: [record()],
      removedIds: ['a@x'],
    })

    expect(mocks.hypothesis.deleteMany.mock.calls[0]?.[0].where.userId).toBe(USER_ID)
    expect(mocks.hypothesis.upsert.mock.calls[0]?.[0].where.userId_recordId.userId).toBe(USER_ID)
    expect(mocks.evidence.deleteMany.mock.calls[0]?.[0].where.userId).toBe(USER_ID)
    expect(mocks.evidence.createMany.mock.calls[0]?.[0].data[0].userId).toBe(USER_ID)
  })

  it('Given a save, should never update an existing evidence row', async () => {
    mocks.hypothesis.upsert.mockResolvedValue({ id: 'db-1', evidence: [{ evidenceId: 'event:1' }] })

    await new PrismaAwarenessRepository().saveHypotheses(USER_ID, {
      upserted: [record()],
      removedIds: [],
    })

    expect(Object.keys(mocks.evidence)).toEqual(['deleteMany', 'createMany'])
  })
})

describe('[PrismaAwarenessRepository] loads', () => {
  it('Given rows, should scope the read by the user and sort like the engine', async () => {
    const later = record({ id: 'b@2', key: 'b', recordedAt: '2026-10-11T08:00:00.000Z' })
    const earlier = record({ id: 'a@1', key: 'a' })
    mocks.hypothesis.findMany.mockResolvedValue([storedRow(later), storedRow(earlier)])

    const loaded = await new PrismaAwarenessRepository().loadHypotheses(USER_ID)

    expect(mocks.hypothesis.findMany.mock.calls[0]?.[0].where).toEqual({ userId: USER_ID })
    expect(loaded.map((entry) => entry.key)).toEqual(['a', 'b'])
  })

  it('Given an unreadable row, should skip it', async () => {
    mocks.hypothesis.findMany.mockResolvedValue([
      storedRow(record(), { kind: 'horoscope' }),
      storedRow(record({ id: 'ok@1', key: 'ok' })),
    ])

    const loaded = await new PrismaAwarenessRepository().loadHypotheses(USER_ID)

    expect(loaded.map((entry) => entry.key)).toEqual(['ok'])
  })

  it('Given claims, should order in the query, skip unknown ones and keep the returned order', async () => {
    mocks.claim.findMany.mockResolvedValue([
      { id: 'a', hypothesisKey: 'k', verdict: 'undo', actor: 'user', at: new Date('2026-10-11T00:00:00.000Z') },
      { id: 'x', hypothesisKey: 'k', verdict: 'maybe', actor: 'user', at: new Date('2026-10-11T00:00:00.000Z') },
      { id: 'b', hypothesisKey: 'k', verdict: 'confirm', actor: 'user', at: new Date('2026-10-11T00:00:00.000Z') },
      { id: 'c', hypothesisKey: 'k', verdict: 'reject', actor: 'user', at: new Date('2026-10-12T00:00:00.000Z') },
    ])

    const loaded = await new PrismaAwarenessRepository().loadClaims(USER_ID)

    expect(mocks.claim.findMany).toHaveBeenCalledWith({
      where: { userId: USER_ID },
      orderBy: [{ at: 'asc' }, { id: 'asc' }],
    })
    expect(loaded.map((claim) => claim.id)).toEqual(['a', 'b', 'c'])
  })
})

describe('[PrismaAwarenessRepository] appendClaim', () => {
  it('Given a claim, should create it and expose no update or delete', async () => {
    mocks.claim.create.mockResolvedValue({})

    await new PrismaAwarenessRepository().appendClaim(USER_ID, {
      id: 'claim-1',
      hypothesisKey: 'k',
      verdict: 'confirm',
      at: '2026-10-11T09:00:00.000Z',
      actor: 'user',
    })

    expect(mocks.claim.create).toHaveBeenCalledWith({
      data: {
        id: 'claim-1',
        userId: USER_ID,
        hypothesisKey: 'k',
        verdict: 'confirm',
        actor: 'user',
        at: new Date('2026-10-11T09:00:00.000Z'),
      },
    })
    expect(Object.keys(mocks.claim)).toEqual(['findMany', 'create'])
    expect(Object.keys(new PrismaAwarenessRepository())).not.toEqual(
      expect.arrayContaining(['updateClaim', 'deleteClaim']),
    )
  })
})

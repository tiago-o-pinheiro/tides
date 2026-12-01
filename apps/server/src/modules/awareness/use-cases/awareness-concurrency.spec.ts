import type { Prisma } from '@prisma/client'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { AWARENESS_CONSENT_VERSIONS, LEGAL_DOCUMENTS_VERSION } from '@tides/models'
import { hypothesis, NOW, TODAY } from '../awareness.fixtures'
import { toHypothesisRow } from '../adapters/hypothesis-row'

const db = vi.hoisted(() => ({
  transaction: vi.fn(),
  queryRaw: vi.fn(),
  beforeReadEvents: async () => {},
  beforeSaveHypothesis: async () => {},
  beforeErase: async () => {},
  beforeReadState: async () => {},
  beforeReadHypotheses: async () => {},
  exists: true,
  user: {} as Record<string, unknown>,
  state: null as Record<string, unknown> | null,
  hypotheses: [] as Record<string, unknown>[],
  claims: [] as Record<string, unknown>[],
  opportunities: [] as Record<string, unknown>[],
}))
vi.mock('../../../services/db/prisma', () => ({ prisma: { $transaction: db.transaction } }))
vi.mock('../../../services/awareness/config', () => ({ awarenessConfig: { enabled: () => true } }))
vi.mock('../observe-awareness', () => ({
  observeAwareness: () => ({ observations: [], evaluatedKinds: ['shift'] }),
}))
vi.mock('@tides/awareness-engine', async () => ({
  ...(await vi.importActual<typeof import('@tides/awareness-engine')>('@tides/awareness-engine')),
  deriveHypotheses: () => ({ hypotheses: [hypothesis()] }),
}))
const { RefreshAwarenessUseCase } = await import('./refresh-awareness.use-case')
const { EraseAwarenessUseCase } = await import('./erase-awareness.use-case')
const { RecordAwarenessConsentUseCase } = await import('./record-awareness-consent.use-case')
const { GetAwarenessViewUseCase } = await import('./get-awareness-view.use-case')
const { PostAwarenessClaimUseCase } = await import('./post-awareness-claim.use-case')
const USER_ID = 'user-1'
const grant = {
  decision: 'granted',
  locale: 'en',
  version: AWARENESS_CONSENT_VERSIONS.en.version,
} as const
const withdrawal = { ...grant, decision: 'withdrawn' } as const
const deferred = () => {
  let resolve!: () => void
  const promise = new Promise<void>((done) => {
    resolve = done
  })
  return { promise, resolve }
}
const pause = () => {
  const entered = deferred(),
    release = deferred()
  return {
    entered: entered.promise,
    release: release.resolve,
    wait: async () => {
      entered.resolve()
      await release.promise
    },
  }
}

// Emulate PostgreSQL's row lock and rollback, running the production default
// constructors and real repositories against transaction-only delegates.
beforeEach(() => {
  vi.useFakeTimers({ toFake: ['Date'] })
  vi.setSystemTime(NOW)
  db.exists = true
  db.user = {
    awarenessConsentGrantedAt: new Date('2026-10-01T00:00:00Z'),
    awarenessConsentVersion: grant.version,
    awarenessConsentLocale: 'en',
    awarenessConsentWithdrawnAt: null,
    awarenessIntroShownAt: NOW,
    birthDate: null,
    termsAcceptedVersion: LEGAL_DOCUMENTS_VERSION,
  }
  db.state = null
  db.hypotheses = []
  db.claims = []
  db.opportunities = []
  db.beforeReadEvents =
    db.beforeSaveHypothesis =
    db.beforeErase =
    db.beforeReadState =
    db.beforeReadHypotheses =
      async () => {}
  const tails = new Map<string, Promise<void>>()
  db.queryRaw.mockClear()
  db.transaction.mockReset().mockImplementation(async (work: (tx: unknown) => Promise<unknown>) => {
    let release: (() => void) | undefined
    let snapshot:
      | {
          user: typeof db.user
          state: Record<string, unknown> | null
          hypotheses: typeof db.hypotheses
          claims: typeof db.claims
          opportunities: typeof db.opportunities
        }
      | undefined
    const tx = {
      $queryRaw: async (sql: Prisma.Sql) => {
        db.queryRaw(sql)
        const id = sql.values[0] as string,
          previous = tails.get(id) ?? Promise.resolve(),
          held = deferred()
        tails.set(id, held.promise)
        release = held.resolve
        await previous
        snapshot = structuredClone({
          user: db.user,
          state: db.state,
          hypotheses: db.hypotheses,
          claims: db.claims,
          opportunities: db.opportunities,
        })
        return db.exists ? [{ id }] : []
      },
      $executeRaw: async () => 0,
      user: {
        findUnique: async () => (db.exists ? db.user : null),
        update: async ({ data }: { data: Record<string, unknown> }) => {
          Object.assign(db.user, data)
        },
        updateMany: async ({ data }: { data: Record<string, unknown> }) => {
          Object.assign(db.user, data)
          return { count: 1 }
        },
      },
      moodEntry: {
        findMany: async () => {
          await db.beforeReadEvents()
          return [
            {
              id: 'entry-1',
              capturedAt: NOW,
              localDayKey: TODAY,
              moodSlot: 1,
              descriptor: null,
              safetyFlag: false,
              memoryFact: null,
            },
          ]
        },
      },
      awarenessHypothesis: {
        findMany: async () => {
          await db.beforeReadHypotheses()
          return db.hypotheses
        },
        upsert: async ({ create }: { create: Record<string, unknown> }) => {
          db.hypotheses = [{ ...create, id: 'stored-1', evidence: [] }]
          await db.beforeSaveHypothesis()
          return { id: 'stored-1', evidence: [] }
        },
        deleteMany: async ({ where }: { where: Record<string, unknown> }) => {
          if (!where.expiredAt) db.hypotheses = []
        },
      },
      awarenessEvidence: { deleteMany: async () => {}, createMany: async () => {} },
      awarenessClaim: {
        findMany: async () => db.claims,
        create: async ({ data }: { data: Record<string, unknown> }) => {
          db.claims.push(data)
        },
        deleteMany: async () => {
          await db.beforeErase()
          db.claims = []
        },
      },
      awarenessState: {
        findUnique: async () => {
          await db.beforeReadState()
          return db.state
        },
        upsert: async ({
          create,
          update,
        }: {
          create: Record<string, unknown>
          update: Record<string, unknown>
        }) => {
          db.state = db.state
            ? { ...db.state, ...update, updatedAt: NOW }
            : {
                associationsRunDay: null,
                echoesDay: null,
                echoesKey: null,
                previousEchoesKey: null,
                ...create,
                updatedAt: NOW,
              }
        },
        deleteMany: async () => {
          db.state = null
        },
      },
      awarenessOpportunity: {
        findMany: async () => db.opportunities,
        createMany: async ({ data }: { data: Record<string, unknown>[] }) => {
          db.opportunities.push(...data)
        },
        updateMany: async () => {},
        deleteMany: async ({ where }: { where: Record<string, unknown> }) => {
          if (!where.createdAt) db.opportunities = []
        },
      },
    }
    try {
      return await work(tx)
    } catch (error) {
      if (snapshot) Object.assign(db, snapshot)
      throw error
    } finally {
      release?.()
    }
  })
})
afterEach(() => vi.useRealTimers())
const refresh = () => new RefreshAwarenessUseCase().execute({ userId: USER_ID, localDay: TODAY })
const clear = () => new EraseAwarenessUseCase().execute(USER_ID)
const expectErased = () => {
  expect(db.hypotheses).toEqual([])
  expect(db.claims).toEqual([])
  expect(db.opportunities).toEqual([])
  expect(db.state).toBeNull()
}

describe('[Awareness] transaction ordering', () => {
  it('Given Clear while refresh loads events, should wait then erase everything before answering', async () => {
    const blocked = pause()
    db.beforeReadEvents = blocked.wait
    const refreshing = refresh()
    await blocked.entered
    let answered = false
    const clearing = clear().then(() => {
      answered = true
    })
    await vi.waitFor(() => expect(db.queryRaw).toHaveBeenCalledTimes(2))
    expect(answered).toBe(false)
    blocked.release()
    await Promise.all([refreshing, clearing])
    expectErased()
  })
  it('Given withdrawal while refresh commits, should erase its write and leave consent withdrawn', async () => {
    const blocked = pause()
    db.beforeSaveHypothesis = blocked.wait
    const refreshing = refresh()
    await blocked.entered
    const withdrawing = new RecordAwarenessConsentUseCase().execute(USER_ID, withdrawal)
    await vi.waitFor(() => expect(db.queryRaw).toHaveBeenCalledTimes(2))
    expect(db.user.awarenessConsentWithdrawnAt).toBeNull()
    blocked.release()
    await Promise.all([refreshing, withdrawing])
    expectErased()
    expect(db.user.awarenessConsentWithdrawnAt).toBeInstanceOf(Date)
    await refresh()
    expectErased()
  })
  it('Given regrant during withdrawal erasure, should grant only after erasure completes', async () => {
    const blocked = pause()
    db.beforeErase = blocked.wait
    const withdrawing = new RecordAwarenessConsentUseCase().execute(USER_ID, withdrawal)
    await blocked.entered
    const granting = new RecordAwarenessConsentUseCase().execute(USER_ID, grant)
    await vi.waitFor(() => expect(db.queryRaw).toHaveBeenCalledTimes(2))
    blocked.release()
    await Promise.all([withdrawing, granting])
    expect(db.user.awarenessConsentWithdrawnAt).toBeNull()
    expect(db.state).not.toBeNull()
    await refresh()
    expect(db.hypotheses).toHaveLength(1)
  })
  it('Given Clear followed by a check-in without GET, should start a fresh state and persist observations', async () => {
    await refresh()
    expect(db.hypotheses).toHaveLength(1)
    await clear()
    expectErased()
    await refresh()
    expect(db.hypotheses).toHaveLength(1)
    expect(db.state?.associationsRunDay).toBe(TODAY)
  })
  it('Given GET in progress before Clear, should erase its cadence writes too', async () => {
    const blocked = pause()
    db.beforeReadState = blocked.wait
    const viewing = new GetAwarenessViewUseCase().execute(USER_ID, TODAY)
    await blocked.entered
    const clearing = clear()
    await vi.waitFor(() => expect(db.queryRaw).toHaveBeenCalledTimes(2))
    blocked.release()
    await Promise.all([viewing, clearing])
    expectErased()
  })
  it('Given an answer in progress before Clear, should erase the answer and every subsequent view write', async () => {
    const record = hypothesis()
    db.hypotheses = [
      {
        ...toHypothesisRow(USER_ID, record),
        id: 'stored-1',
        evidence: record.evidence.map((item) => ({ evidenceId: item.id, weight: item.weight })),
      },
    ]
    const blocked = pause()
    db.beforeReadHypotheses = blocked.wait
    const answering = new PostAwarenessClaimUseCase().execute(
      USER_ID,
      { key: record.key, verdict: 'confirm' },
      TODAY,
    )
    await blocked.entered
    const clearing = clear()
    await vi.waitFor(() => expect(db.queryRaw).toHaveBeenCalledTimes(2))
    blocked.release()
    await Promise.all([answering, clearing])
    expectErased()
  })
  it('Given a failed refresh save, should roll back before swallowing the error', async () => {
    db.beforeSaveHypothesis = async () => {
      throw new Error('write failed')
    }
    await refresh()
    expectErased()
  })
  it('Given a deleted account, should fail closed before state can be recreated', async () => {
    db.exists = false
    await expect(clear()).rejects.toMatchObject({ code: 'USER_NOT_FOUND' })
    await expect(new GetAwarenessViewUseCase().execute(USER_ID, TODAY)).rejects.toMatchObject({
      code: 'USER_NOT_FOUND',
    })
    await expect(new RecordAwarenessConsentUseCase().execute(USER_ID, grant)).rejects.toMatchObject(
      { code: 'USER_NOT_FOUND' },
    )
    await refresh()
    expectErased()
    for (const [sql] of db.queryRaw.mock.calls) {
      expect((sql as Prisma.Sql).sql).toMatch(/WHERE id = \? FOR UPDATE/)
      expect((sql as Prisma.Sql).values).toEqual([USER_ID])
    }
    expect(db.transaction).toHaveBeenCalledWith(expect.any(Function), {
      maxWait: 10_000,
      timeout: 15_000,
    })
  })
})

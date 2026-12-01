import type { FastifyBaseLogger } from 'fastify'
import { Prisma } from '@prisma/client'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { EARLIER_ACCEPTED_LEGAL_DOCUMENTS_VERSIONS, LEGAL_DOCUMENTS_VERSION } from '@tides/models'

const mocks = vi.hoisted(() => ({
  oneOffRunUpdateMany: vi.fn(),
  oneOffRunCreate: vi.fn(),
}))

vi.mock('../db/prisma', () => ({
  prisma: { oneOffRun: { updateMany: mocks.oneOffRunUpdateMany, create: mocks.oneOffRunCreate } },
}))
vi.mock('../../modules/user/use-cases/delete-me.use-case', () => ({
  DeleteMeUseCase: class {
    executeIfStillDue = vi.fn()
  },
}))

const { TERMS_DECLINE_DELETE_DAYS, TERMS_DECLINE_SWEEP_BATCH, declinedDueForDeletion, runTermsDeclineSweepTick } =
  await import('./terms-decline-sweep')
type Deps = Parameters<typeof runTermsDeclineSweepTick>[1]

const NOW = new Date('2026-11-30T12:00:00.000Z')
const MS_PER_DAY = 86_400_000

const buildLog = () => {
  const log = { info: vi.fn(), error: vi.fn(), warn: vi.fn(), debug: vi.fn() }
  return log as unknown as FastifyBaseLogger & typeof log
}

const buildDeps = (overrides: Partial<NonNullable<Deps>> = {}) => {
  const userIds = Array.from({ length: 3 }, (_, index) => `user-${index}`)
  return {
    now: () => NOW,
    selectUserIds: vi.fn(async () => userIds),
    deleteAccount: vi.fn(async (_userId: string, _log: FastifyBaseLogger) => true),
    claimTick: vi.fn(async () => true),
    holdLock: vi.fn(async () => undefined),
    ...overrides,
  }
}

describe('[runTermsDeclineSweepTick]', () => {
  it('Given a tick, should run exactly one selection query bounded by the batch size', async () => {
    const deps = buildDeps()

    await runTermsDeclineSweepTick(buildLog(), deps)

    expect(deps.selectUserIds).toHaveBeenCalledTimes(1)
    expect(deps.selectUserIds).toHaveBeenCalledWith(expect.anything(), TERMS_DECLINE_SWEEP_BATCH)
    expect(TERMS_DECLINE_SWEEP_BATCH).toBe(50)
  })

  it('Given the selection returns users, should delete each account in order', async () => {
    const deps = buildDeps()

    await runTermsDeclineSweepTick(buildLog(), deps)

    expect(deps.deleteAccount).toHaveBeenNthCalledWith(1, 'user-0', expect.anything(), declinedDueForDeletion(NOW))
    expect(deps.deleteAccount).toHaveBeenNthCalledWith(2, 'user-1', expect.anything(), declinedDueForDeletion(NOW))
    expect(deps.deleteAccount).toHaveBeenNthCalledWith(3, 'user-2', expect.anything(), declinedDueForDeletion(NOW))
  })

  it('Given an account no longer due at deletion, should skip it and count only successful deletions', async () => {
    const log = buildLog()
    const deleteAccount = vi.fn(async (userId: string) => userId !== 'user-1')

    await runTermsDeclineSweepTick(log, buildDeps({ deleteAccount }))

    expect(deleteAccount).toHaveBeenCalledTimes(3)
    expect(log.info).toHaveBeenCalledWith(
      expect.objectContaining({ deletedCount: 2, failedCount: 0 }),
      expect.any(String),
    )
  })

  it('Given one user fails, should log the id only and keep deleting the rest', async () => {
    const deleteAccount = vi.fn(async (userId: string, _log: FastifyBaseLogger) => {
      if (userId === 'user-1') throw new Error('db down')
      return true
    })
    const log = buildLog()

    await runTermsDeclineSweepTick(log, buildDeps({ deleteAccount }))

    expect(deleteAccount).toHaveBeenCalledTimes(3)
    expect(log.error).toHaveBeenCalledWith(
      expect.objectContaining({ event: 'terms.decline_sweep.user_failed', userId: 'user-1' }),
      expect.any(String),
    )
    expect(log.info).toHaveBeenCalledWith(
      expect.objectContaining({ deletedCount: 2, failedCount: 1 }),
      expect.any(String),
    )
  })

  it('Given the tick cannot claim the lock, should select and delete nothing', async () => {
    const deps = buildDeps({ claimTick: vi.fn(async () => false) })

    await runTermsDeclineSweepTick(buildLog(), deps)

    expect(deps.selectUserIds).not.toHaveBeenCalled()
    expect(deps.deleteAccount).not.toHaveBeenCalled()
  })

  it('Given the selection fails, should log and resolve', async () => {
    const log = buildLog()

    await expect(
      runTermsDeclineSweepTick(log, buildDeps({ selectUserIds: vi.fn(async () => Promise.reject(new Error('db down'))) })),
    ).resolves.toBeUndefined()

    expect(log.error).toHaveBeenCalledWith(expect.objectContaining({ event: 'terms.decline_sweep.failed' }), expect.any(String))
  })

  it('Given every feature flag off, should still delete', async () => {
    vi.stubEnv('AWARENESS_ENABLED', 'false')
    const deps = buildDeps()

    await runTermsDeclineSweepTick(buildLog(), deps)

    expect(deps.deleteAccount).toHaveBeenCalledTimes(3)
    vi.unstubAllEnvs()
  })
})

describe('[runTermsDeclineSweepTick] lock', () => {
  beforeEach(() => {
    mocks.oneOffRunUpdateMany.mockReset()
    mocks.oneOffRunCreate.mockReset()
  })

  it('Given two concurrent ticks on the real lock, should let only one select and delete', async () => {
    let lockStartedAt: Date | null = null
    mocks.oneOffRunUpdateMany.mockImplementation(async ({ where, data }) => {
      if (lockStartedAt === null) return { count: 0 }
      if (where.startedAt && lockStartedAt.getTime() >= where.startedAt.lt.getTime()) return { count: 0 }
      lockStartedAt = data.startedAt
      return { count: 1 }
    })
    mocks.oneOffRunCreate.mockImplementation(async () => {
      if (lockStartedAt !== null) {
        throw new Prisma.PrismaClientKnownRequestError('Unique constraint failed', { code: 'P2002', clientVersion: 'test' })
      }
      lockStartedAt = new Date()
      return { id: 'terms-decline-sweep-lock' }
    })
    const { claimTick: _unused, ...rest } = buildDeps()
    const { claimIntervalTick } = await import('../interval-lock/interval-lock')
    const claimTick = (log: FastifyBaseLogger) => claimIntervalTick(log, 'terms-decline-sweep-lock', 10 * 60 * 1000)
    const deps = { ...rest, claimTick }

    await Promise.all([runTermsDeclineSweepTick(buildLog(), deps), runTermsDeclineSweepTick(buildLog(), deps)])

    expect(deps.selectUserIds).toHaveBeenCalledTimes(1)
    expect(deps.deleteAccount).toHaveBeenCalledTimes(3)
  })
})

describe('[declinedDueForDeletion]', () => {
  it('Given the delete window, should cut at thirty days before now', () => {
    const where = declinedDueForDeletion(NOW)

    expect(TERMS_DECLINE_DELETE_DAYS).toBe(30)
    expect(where.termsDeclinedAt).toEqual({ lt: new Date(NOW.getTime() - 30 * MS_PER_DAY) })
  })

  it('Given the acceptance condition, should select never-accepted and not-current alike', () => {
    expect(declinedDueForDeletion(NOW).OR).toEqual([
      { termsAcceptedVersion: null },
      { termsAcceptedVersion: { not: LEGAL_DOCUMENTS_VERSION } },
    ])
  })

  describe('applied to sample accounts', () => {
    type Sample = { termsDeclinedAt: Date | null; termsAcceptedVersion: string | null }
    const daysAgo = (days: number): Date => new Date(NOW.getTime() - days * MS_PER_DAY)
    const selects = (sample: Sample): boolean => {
      const where = declinedDueForDeletion(NOW)
      const cutoff = (where.termsDeclinedAt as { lt: Date }).lt
      const outdated = sample.termsAcceptedVersion === null || sample.termsAcceptedVersion !== LEGAL_DOCUMENTS_VERSION
      return sample.termsDeclinedAt !== null && sample.termsDeclinedAt < cutoff && outdated
    }

    it('Given a decline 31 days ago and no acceptance, should select', () => {
      expect(selects({ termsDeclinedAt: daysAgo(31), termsAcceptedVersion: null })).toBe(true)
    })

    it('Given a decline 29 days ago, should not select', () => {
      expect(selects({ termsDeclinedAt: daysAgo(29), termsAcceptedVersion: null })).toBe(false)
    })

    it('Given a decline later answered by accepting the current version, should not select', () => {
      expect(selects({ termsDeclinedAt: daysAgo(40), termsAcceptedVersion: LEGAL_DOCUMENTS_VERSION })).toBe(false)
    })

    it.each(EARLIER_ACCEPTED_LEGAL_DOCUMENTS_VERSIONS)(
      'Given standing acceptance of %s and a decline of the current version 31 days ago, should select',
      (version) => {
        expect(selects({ termsDeclinedAt: daysAgo(31), termsAcceptedVersion: version })).toBe(true)
      },
    )

    it.each(EARLIER_ACCEPTED_LEGAL_DOCUMENTS_VERSIONS)(
      'Given %s accepted after declining, so the decline is cleared, should not select',
      (version) => {
        expect(selects({ termsDeclinedAt: null, termsAcceptedVersion: version })).toBe(false)
      },
    )

    it('Given 1.13 accepted and never declined, should not select however long ago it was accepted', () => {
      expect(selects({ termsDeclinedAt: null, termsAcceptedVersion: 'privacy:1.13|terms:1.7' })).toBe(false)
    })

    it('Given an account that never declined, should not select', () => {
      expect(selects({ termsDeclinedAt: null, termsAcceptedVersion: null })).toBe(false)
    })
  })
})

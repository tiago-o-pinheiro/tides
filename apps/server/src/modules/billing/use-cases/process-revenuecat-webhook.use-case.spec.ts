import { describe, it, expect, vi, beforeEach } from 'vitest'
import { Prisma } from '@prisma/client'
import type { FastifyBaseLogger } from 'fastify'

const {
  userGetUniqueSpy,
  userUpdateSpy,
  userTransactionSpy,
  txQueryRawSpy,
  auditGetUniqueSpy,
  auditGetOneSpy,
  auditCreateSpy,
} = vi.hoisted(() => {
  const txQueryRawSpy = vi.fn<(...args: unknown[]) => Promise<unknown>>(async () => [])
  return {
    userGetUniqueSpy: vi.fn<(args: unknown) => Promise<unknown>>(),
    userUpdateSpy: vi.fn<(args: unknown, tx?: unknown) => Promise<unknown>>(async () => ({})),
    userTransactionSpy: vi.fn(async (fn: (tx: unknown) => Promise<unknown>) =>
      fn({ $queryRaw: txQueryRawSpy }),
    ),
    txQueryRawSpy,
    auditGetUniqueSpy: vi.fn<(args: unknown) => Promise<unknown>>(),
    auditGetOneSpy: vi.fn<(args: unknown, tx?: unknown) => Promise<unknown>>(async () => null),
    auditCreateSpy: vi.fn<(args: { data: Record<string, unknown> }, tx?: unknown) => Promise<unknown>>(
      async () => ({}),
    ),
  }
})

vi.mock('../../auth/repositories/user.repository', () => ({
  UserRepository: class {
    getUnique = userGetUniqueSpy
    update = userUpdateSpy
    transaction = userTransactionSpy
  },
}))

vi.mock('../repositories/subscription-audit.repository', () => ({
  SubscriptionAuditRepository: class {
    getUnique = auditGetUniqueSpy
    getOne = auditGetOneSpy
    create = auditCreateSpy
  },
}))

const enqueueMemoryBackfillSpy = vi.fn<(userId: string, trigger: string) => Promise<void>>(
  async () => {},
)

vi.mock('../../../services/memory-backfill/memory-backfill', () => ({
  enqueueMemoryBackfill: (userId: string, trigger: string) =>
    enqueueMemoryBackfillSpy(userId, trigger),
}))

import {
  ProcessRevenueCatWebhookUseCase,
  decideEntitlement,
} from './process-revenuecat-webhook.use-case'
import { type RevenueCatEvent } from '../schemas/billing.schema'

const buildEvent = (overrides: Partial<RevenueCatEvent> = {}): RevenueCatEvent => ({
  id: 'evt_1',
  type: 'INITIAL_PURCHASE',
  app_user_id: 'user-1',
  product_id: 'tides_plus_monthly',
  expiration_at_ms: 1_800_000_000_000,
  event_timestamp_ms: 1_770_000_000_000,
  period_type: 'normal',
  store: 'app_store',
  ...overrides,
})

const auditDataOfCall = (index: number): Record<string, unknown> => {
  const call = auditCreateSpy.mock.calls[index]?.[0] as { data: Record<string, unknown> }
  return call.data
}

describe('[decideEntitlement]', () => {
  it('Given activating events, should map to activate/active', () => {
    for (const type of ['INITIAL_PURCHASE', 'RENEWAL', 'PRODUCT_CHANGE', 'UNCANCELLATION']) {
      expect(decideEntitlement(type)).toEqual({ decision: 'activate', status: 'active' })
    }
  })

  it('Given EXPIRATION, should map to deactivate/expired (the only downgrade signal)', () => {
    expect(decideEntitlement('EXPIRATION')).toEqual({ decision: 'deactivate', status: 'expired' })
  })

  it('Given CANCELLATION and BILLING_ISSUE, should record only (no downgrade)', () => {
    expect(decideEntitlement('CANCELLATION')).toEqual({
      decision: 'record_only',
      status: 'cancelled',
    })
    expect(decideEntitlement('BILLING_ISSUE')).toEqual({
      decision: 'record_only',
      status: 'billing_issue',
    })
  })

  it('Given an unrecognized event type, should be ignored/unknown', () => {
    expect(decideEntitlement('SUBSCRIPTION_PAUSED')).toEqual({
      decision: 'ignored',
      status: 'unknown',
    })
  })
})

describe('[ProcessRevenueCatWebhookUseCase]', () => {
  beforeEach(() => {
    userGetUniqueSpy.mockReset().mockResolvedValue({ id: 'user-1' })
    userUpdateSpy.mockReset().mockResolvedValue({})
    userTransactionSpy
      .mockReset()
      .mockImplementation(async (fn: (tx: unknown) => Promise<unknown>) =>
        fn({ $queryRaw: txQueryRawSpy }),
      )
    txQueryRawSpy.mockReset().mockResolvedValue([])
    auditGetUniqueSpy.mockReset().mockResolvedValue(null)
    auditGetOneSpy.mockReset().mockResolvedValue(null)
    auditCreateSpy.mockReset().mockResolvedValue({})
    enqueueMemoryBackfillSpy.mockReset().mockResolvedValue(undefined)
  })

  it('Given an INITIAL_PURCHASE, should flip isPremium true and record an audit row with the event timestamp', async () => {
    await new ProcessRevenueCatWebhookUseCase().execute(buildEvent())

    expect(userUpdateSpy).toHaveBeenCalledTimes(1)
    expect(userUpdateSpy.mock.calls[0]?.[0]).toEqual({
      where: { id: 'user-1' },
      data: { isPremium: true },
    })
    expect(auditCreateSpy).toHaveBeenCalledTimes(1)
    const auditData = auditDataOfCall(0)
    expect(auditData.eventId).toBe('evt_1')
    expect(auditData.eventType).toBe('activate')
    expect(auditData.rawEventType).toBe('INITIAL_PURCHASE')
    expect(auditData.status).toBe('active')
    expect(auditData.expiresAt).toBeInstanceOf(Date)
    expect(auditData.eventAt).toEqual(new Date(1_770_000_000_000))
  })

  it('Given an INITIAL_PURCHASE with period_type "trial", should flip isPremium true (trial is an active entitlement)', async () => {
    await new ProcessRevenueCatWebhookUseCase().execute(
      buildEvent({ id: 'evt_trial', period_type: 'trial' }),
    )

    expect(userUpdateSpy).toHaveBeenCalledTimes(1)
    expect(userUpdateSpy.mock.calls[0]?.[0]).toEqual({
      where: { id: 'user-1' },
      data: { isPremium: true },
    })
    const auditData = auditDataOfCall(0)
    expect(auditData.periodType).toBe('trial')
    expect(auditData.status).toBe('active')
  })

  it('Given an EXPIRATION with no newer processed event, should flip isPremium false', async () => {
    await new ProcessRevenueCatWebhookUseCase().execute(
      buildEvent({ id: 'evt_exp', type: 'EXPIRATION' }),
    )

    expect(userUpdateSpy).toHaveBeenCalledTimes(1)
    expect(userUpdateSpy.mock.calls[0]?.[0]).toEqual({
      where: { id: 'user-1' },
      data: { isPremium: false },
    })
  })

  it('Given a late-retried EXPIRATION older than an already-processed RENEWAL, should record it as superseded without downgrading', async () => {
    auditGetOneSpy.mockResolvedValue({ id: 'audit-newer-renewal' })

    await new ProcessRevenueCatWebhookUseCase().execute(
      buildEvent({
        id: 'evt_exp_stale',
        type: 'EXPIRATION',
        event_timestamp_ms: 1_769_000_000_000,
      }),
    )

    expect(userUpdateSpy).not.toHaveBeenCalled()
    expect(auditGetOneSpy).toHaveBeenCalledTimes(1)
    expect(auditGetOneSpy.mock.calls[0]?.[0]).toMatchObject({
      where: {
        userId: 'user-1',
        eventType: { in: ['activate', 'deactivate'] },
        eventAt: { gt: new Date(1_769_000_000_000) },
      },
    })
    const auditData = auditDataOfCall(0)
    expect(auditData.eventType).toBe('deactivate')
    expect(auditData.status).toBe('superseded')
    expect(auditData.eventAt).toEqual(new Date(1_769_000_000_000))
  })

  it('Given a late-replayed RENEWAL older than an already-processed EXPIRATION, should not re-activate the lapsed user', async () => {
    auditGetOneSpy.mockResolvedValue({ id: 'audit-newer-expiration' })

    await new ProcessRevenueCatWebhookUseCase().execute(
      buildEvent({
        id: 'evt_renewal_stale',
        type: 'RENEWAL',
        event_timestamp_ms: 1_769_000_000_000,
      }),
    )

    expect(userUpdateSpy).not.toHaveBeenCalled()
    const auditData = auditDataOfCall(0)
    expect(auditData.status).toBe('superseded')
  })

  it('Given an event with no event_timestamp_ms, should apply the flip without the ordering guard', async () => {
    await new ProcessRevenueCatWebhookUseCase().execute(
      buildEvent({ id: 'evt_no_ts', type: 'EXPIRATION', event_timestamp_ms: null }),
    )

    expect(auditGetOneSpy).not.toHaveBeenCalled()
    expect(userUpdateSpy).toHaveBeenCalledTimes(1)
    const auditData = auditDataOfCall(0)
    expect(auditData.eventAt).toBeNull()
  })

  it('Given a CANCELLATION, should NOT flip isPremium but still record the status', async () => {
    await new ProcessRevenueCatWebhookUseCase().execute(
      buildEvent({ id: 'evt_cancel', type: 'CANCELLATION' }),
    )

    expect(userUpdateSpy).not.toHaveBeenCalled()
    expect(auditGetOneSpy).not.toHaveBeenCalled()
    expect(auditCreateSpy).toHaveBeenCalledTimes(1)
    const auditData = auditDataOfCall(0)
    expect(auditData.status).toBe('cancelled')
    expect(auditData.eventType).toBe('record_only')
  })

  it('Given a BILLING_ISSUE, should NOT flip isPremium but still record the status', async () => {
    await new ProcessRevenueCatWebhookUseCase().execute(
      buildEvent({ id: 'evt_billing', type: 'BILLING_ISSUE' }),
    )

    expect(userUpdateSpy).not.toHaveBeenCalled()
    const auditData = auditDataOfCall(0)
    expect(auditData.status).toBe('billing_issue')
  })

  it('Given an already-processed eventId, should no-op (idempotent replay applies once)', async () => {
    auditGetUniqueSpy.mockResolvedValue({ id: 'audit-existing' })

    await new ProcessRevenueCatWebhookUseCase().execute(buildEvent())

    expect(userUpdateSpy).not.toHaveBeenCalled()
    expect(auditCreateSpy).not.toHaveBeenCalled()
  })

  it('Given a race where the audit insert hits the unique constraint, should swallow it and no-op', async () => {
    auditCreateSpy.mockRejectedValue(
      new Prisma.PrismaClientKnownRequestError('Unique constraint failed', {
        code: 'P2002',
        clientVersion: '5.22.0',
      }),
    )

    await expect(
      new ProcessRevenueCatWebhookUseCase().execute(buildEvent()),
    ).resolves.toBeUndefined()
  })

  it('Given an unknown app_user_id, should ack as a no-op without recording or mutating', async () => {
    userGetUniqueSpy.mockResolvedValue(null)

    await new ProcessRevenueCatWebhookUseCase().execute(buildEvent({ app_user_id: 'ghost' }))

    expect(auditGetUniqueSpy).not.toHaveBeenCalled()
    expect(userUpdateSpy).not.toHaveBeenCalled()
    expect(auditCreateSpy).not.toHaveBeenCalled()
  })

  it('Given a non-TRANSFER event with no app_user_id, should warn and no-op instead of throwing', async () => {
    const warnSpy = vi.fn()

    await expect(
      new ProcessRevenueCatWebhookUseCase().execute(
        buildEvent({ app_user_id: null }),
        { warn: warnSpy } as unknown as FastifyBaseLogger,
      ),
    ).resolves.toBeUndefined()

    expect(warnSpy).toHaveBeenCalledTimes(1)
    expect(userGetUniqueSpy).not.toHaveBeenCalled()
    expect(userUpdateSpy).not.toHaveBeenCalled()
    expect(auditCreateSpy).not.toHaveBeenCalled()
  })

  it('Given a null expiration and missing product/store, should default gracefully', async () => {
    await new ProcessRevenueCatWebhookUseCase().execute(
      buildEvent({ id: 'evt_null', expiration_at_ms: null, product_id: null, store: null }),
    )

    const auditData = auditDataOfCall(0)
    expect(auditData.expiresAt).toBeNull()
    expect(auditData.productId).toBe('')
    expect(auditData.store).toBe('')
  })

  describe('memory backfill trigger (G2/G3/G4/G6)', () => {
    it.each(['INITIAL_PURCHASE', 'RENEWAL', 'PRODUCT_CHANGE', 'UNCANCELLATION'] as const)(
      'Given a %s event, should enqueue a conversion backfill for that user after the transaction resolves',
      async (type) => {
        await new ProcessRevenueCatWebhookUseCase().execute(buildEvent({ id: `evt_${type}`, type }))

        expect(enqueueMemoryBackfillSpy).toHaveBeenCalledWith('user-1', 'conversion')
      },
    )

    it('Given an EXPIRATION (deactivate), should never enqueue a backfill', async () => {
      await new ProcessRevenueCatWebhookUseCase().execute(
        buildEvent({ type: 'EXPIRATION' }),
      )

      expect(enqueueMemoryBackfillSpy).not.toHaveBeenCalled()
    })

    it.each(['CANCELLATION', 'BILLING_ISSUE'] as const)(
      'Given a %s (record_only), should never enqueue a backfill',
      async (type) => {
        await new ProcessRevenueCatWebhookUseCase().execute(buildEvent({ id: `evt_${type}`, type }))

        expect(enqueueMemoryBackfillSpy).not.toHaveBeenCalled()
      },
    )

    it('Given an unknown event type, should never enqueue a backfill', async () => {
      await new ProcessRevenueCatWebhookUseCase().execute(
        buildEvent({ type: 'SOMETHING_ELSE' as never }),
      )

      expect(enqueueMemoryBackfillSpy).not.toHaveBeenCalled()
    })

    it('Given a superseded activate (predates an already-processed flip), should never enqueue a backfill (flipped stays false)', async () => {
      auditGetOneSpy.mockResolvedValue({ id: 'newer-audit-row' })

      await new ProcessRevenueCatWebhookUseCase().execute(buildEvent())

      expect(enqueueMemoryBackfillSpy).not.toHaveBeenCalled()
    })

    it('Given the same event id processed twice (G4), should enqueue at most once', async () => {
      await new ProcessRevenueCatWebhookUseCase().execute(buildEvent())
      auditGetUniqueSpy.mockResolvedValue({ id: 'already-recorded' })
      await new ProcessRevenueCatWebhookUseCase().execute(buildEvent())

      expect(enqueueMemoryBackfillSpy).toHaveBeenCalledTimes(1)
    })

    it('Given repeated RENEWAL floods (G3), should keep attempting to enqueue -- the idempotency lives in enqueueMemoryBackfill itself', async () => {
      await new ProcessRevenueCatWebhookUseCase().execute(buildEvent({ id: 'evt_r1', type: 'RENEWAL' }))
      await new ProcessRevenueCatWebhookUseCase().execute(buildEvent({ id: 'evt_r2', type: 'RENEWAL' }))

      expect(enqueueMemoryBackfillSpy).toHaveBeenCalledTimes(2)
      expect(enqueueMemoryBackfillSpy).toHaveBeenNthCalledWith(1, 'user-1', 'conversion')
      expect(enqueueMemoryBackfillSpy).toHaveBeenNthCalledWith(2, 'user-1', 'conversion')
    })

    it('Given the backfill enqueue never resolves, should still resolve execute() (never awaited, G6)', async () => {
      enqueueMemoryBackfillSpy.mockReturnValue(new Promise(() => {}))

      await expect(
        new ProcessRevenueCatWebhookUseCase().execute(buildEvent()),
      ).resolves.toBeUndefined()
    })
  })
})

describe('[ProcessRevenueCatWebhookUseCase] TRANSFER', () => {
  const buildTransfer = (overrides: Partial<RevenueCatEvent> = {}): RevenueCatEvent => ({
    id: 'evt_transfer',
    type: 'TRANSFER',
    app_user_id: null,
    product_id: null,
    expiration_at_ms: null,
    event_timestamp_ms: 1_770_000_000_000,
    period_type: null,
    store: 'app_store',
    transferred_from: ['user-old'],
    transferred_to: ['user-new'],
    ...overrides,
  })

  beforeEach(() => {
    userGetUniqueSpy
      .mockReset()
      .mockImplementation(async (args: unknown) => {
        const id = (args as { where: { id: string } }).where.id
        return id.startsWith('user-') ? { id } : null
      })
    userUpdateSpy.mockReset().mockResolvedValue({})
    userTransactionSpy
      .mockReset()
      .mockImplementation(async (fn: (tx: unknown) => Promise<unknown>) =>
        fn({ $queryRaw: txQueryRawSpy }),
      )
    txQueryRawSpy.mockReset().mockResolvedValue([])
    auditGetUniqueSpy.mockReset().mockResolvedValue(null)
    auditGetOneSpy.mockReset().mockResolvedValue(null)
    auditCreateSpy.mockReset().mockResolvedValue({})
    enqueueMemoryBackfillSpy.mockReset().mockResolvedValue(undefined)
  })

  it('Given a TRANSFER, should deactivate every transferred_from user and activate every transferred_to user, with an audit row per side', async () => {
    await new ProcessRevenueCatWebhookUseCase().execute(buildTransfer())

    expect(userUpdateSpy).toHaveBeenCalledTimes(2)
    expect(userUpdateSpy.mock.calls[0]?.[0]).toEqual({
      where: { id: 'user-old' },
      data: { isPremium: false },
    })
    expect(userUpdateSpy.mock.calls[1]?.[0]).toEqual({
      where: { id: 'user-new' },
      data: { isPremium: true },
    })

    expect(auditCreateSpy).toHaveBeenCalledTimes(2)
    const fromRow = auditDataOfCall(0)
    expect(fromRow.eventId).toBe('evt_transfer:from:user-old')
    expect(fromRow.eventType).toBe('deactivate')
    expect(fromRow.rawEventType).toBe('TRANSFER')
    expect(fromRow.status).toBe('transfer_out')
    expect(fromRow.eventAt).toEqual(new Date(1_770_000_000_000))
    const toRow = auditDataOfCall(1)
    expect(toRow.eventId).toBe('evt_transfer:to:user-new')
    expect(toRow.eventType).toBe('activate')
    expect(toRow.status).toBe('transfer_in')
  })

  it('Given an unknown user id on one side, should log and continue processing the other side', async () => {
    const warnSpy = vi.fn()

    await expect(
      new ProcessRevenueCatWebhookUseCase().execute(
        buildTransfer({ transferred_from: ['$RCAnonymousID:abc123'] }),
        { warn: warnSpy } as unknown as FastifyBaseLogger,
      ),
    ).resolves.toBeUndefined()

    expect(warnSpy).toHaveBeenCalledTimes(1)
    expect(userUpdateSpy).toHaveBeenCalledTimes(1)
    expect(userUpdateSpy.mock.calls[0]?.[0]).toEqual({
      where: { id: 'user-new' },
      data: { isPremium: true },
    })
    expect(auditCreateSpy).toHaveBeenCalledTimes(1)
    expect(auditDataOfCall(0).eventId).toBe('evt_transfer:to:user-new')
  })

  it('Given a replayed TRANSFER whose per-side audit rows already exist, should no-op both sides', async () => {
    auditGetUniqueSpy.mockResolvedValue({ id: 'audit-existing' })

    await new ProcessRevenueCatWebhookUseCase().execute(buildTransfer())

    expect(userUpdateSpy).not.toHaveBeenCalled()
    expect(auditCreateSpy).not.toHaveBeenCalled()
  })

  it('Given null transfer arrays, should no-op without throwing', async () => {
    await expect(
      new ProcessRevenueCatWebhookUseCase().execute(
        buildTransfer({ transferred_from: null, transferred_to: null }),
      ),
    ).resolves.toBeUndefined()

    expect(userUpdateSpy).not.toHaveBeenCalled()
    expect(auditCreateSpy).not.toHaveBeenCalled()
  })

  it('Given a stale TRANSFER older than an already-processed entitlement event, should record superseded rows without flipping', async () => {
    auditGetOneSpy.mockResolvedValue({ id: 'audit-newer' })

    await new ProcessRevenueCatWebhookUseCase().execute(
      buildTransfer({ event_timestamp_ms: 1_769_000_000_000 }),
    )

    expect(userUpdateSpy).not.toHaveBeenCalled()
    expect(auditCreateSpy).toHaveBeenCalledTimes(2)
    expect(auditDataOfCall(0).status).toBe('superseded')
    expect(auditDataOfCall(1).status).toBe('superseded')
  })

  describe('memory backfill trigger (G2 TRANSFER-in)', () => {
    it('Given a TRANSFER, should enqueue a conversion backfill for the transferred_to (gaining) user only', async () => {
      await new ProcessRevenueCatWebhookUseCase().execute(buildTransfer())

      expect(enqueueMemoryBackfillSpy).toHaveBeenCalledTimes(1)
      expect(enqueueMemoryBackfillSpy).toHaveBeenCalledWith('user-new', 'conversion')
    })

    it('Given a TRANSFER with multiple gaining users, should enqueue once per gaining user', async () => {
      await new ProcessRevenueCatWebhookUseCase().execute(
        buildTransfer({ transferred_to: ['user-new-a', 'user-new-b'] }),
      )

      expect(enqueueMemoryBackfillSpy).toHaveBeenCalledWith('user-new-a', 'conversion')
      expect(enqueueMemoryBackfillSpy).toHaveBeenCalledWith('user-new-b', 'conversion')
    })
  })
})

describe('[ProcessRevenueCatWebhookUseCase] concurrent entitlement flips', () => {
  type FlipAuditRow = { eventType: 'activate' | 'deactivate'; eventAt: Date }

  const buildRaceEvent = (overrides: Partial<RevenueCatEvent>): RevenueCatEvent => ({
    id: 'evt_race',
    type: 'EXPIRATION',
    app_user_id: 'user-1',
    product_id: 'tides_plus_monthly',
    expiration_at_ms: null,
    event_timestamp_ms: 1_000,
    period_type: 'normal',
    store: 'app_store',
    ...overrides,
  })

  const runConcurrentPair = async (
    first: RevenueCatEvent,
    second: RevenueCatEvent,
  ): Promise<boolean> => {
    let isPremium = false
    const auditStore: FlipAuditRow[] = []
    let lockChain: Promise<unknown> = Promise.resolve()

    userGetUniqueSpy.mockReset().mockResolvedValue({ id: 'user-1' })
    auditGetUniqueSpy.mockReset().mockResolvedValue(null)
    txQueryRawSpy.mockReset().mockResolvedValue([])

    userUpdateSpy.mockReset().mockImplementation(async (args: unknown) => {
      isPremium = (args as { data: { isPremium: boolean } }).data.isPremium
      return {}
    })

    auditGetOneSpy.mockReset().mockImplementation(async (args: unknown) => {
      const threshold = (args as { where: { eventAt: { gt: Date } } }).where.eventAt.gt.getTime()
      const newer = auditStore.find((row) => row.eventAt.getTime() > threshold)
      return newer ? { id: 'audit-row' } : null
    })

    auditCreateSpy.mockReset().mockImplementation(async (args: { data: Record<string, unknown> }) => {
      const { eventType, eventAt } = args.data as { eventType: string; eventAt: Date | null }
      if (eventAt) {
        auditStore.push({ eventType: eventType as 'activate' | 'deactivate', eventAt })
      }
      return {}
    })

    userTransactionSpy.mockReset().mockImplementation((fn: (tx: unknown) => Promise<unknown>) => {
      const run = lockChain.then(() => fn({ $queryRaw: txQueryRawSpy }))
      lockChain = run.catch(() => undefined)
      return run
    })

    const useCase = new ProcessRevenueCatWebhookUseCase()
    await Promise.all([useCase.execute(first), useCase.execute(second)])

    return isPremium
  }

  it('Given EXPIRATION delivered before a concurrent, newer RENEWAL, should end with isPremium true', async () => {
    const expiration = buildRaceEvent({
      id: 'evt_exp',
      type: 'EXPIRATION',
      event_timestamp_ms: 1_000,
    })
    const renewal = buildRaceEvent({
      id: 'evt_renew',
      type: 'RENEWAL',
      event_timestamp_ms: 2_000,
    })

    expect(await runConcurrentPair(expiration, renewal)).toBe(true)
  })

  it('Given a newer RENEWAL delivered before a concurrent, older EXPIRATION, should still end with isPremium true', async () => {
    const renewal = buildRaceEvent({
      id: 'evt_renew',
      type: 'RENEWAL',
      event_timestamp_ms: 2_000,
    })
    const expiration = buildRaceEvent({
      id: 'evt_exp',
      type: 'EXPIRATION',
      event_timestamp_ms: 1_000,
    })

    expect(await runConcurrentPair(renewal, expiration)).toBe(true)
  })
})

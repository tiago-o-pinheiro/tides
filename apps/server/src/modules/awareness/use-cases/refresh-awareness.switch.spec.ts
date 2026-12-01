import { describe, expect, it, vi } from 'vitest'
import type { AwarenessEvent, Hypothesis } from '@tides/awareness-engine'
import {
  FakeAwarenessRepository,
  FakeAwarenessRetention,
  FakeAwarenessStates,
  FakeAwarenessConsents,
  NOW,
  TODAY,
  checkInEvent,
} from '../awareness.fixtures'
import { RefreshAwarenessUseCase, type RefreshAwarenessDeps } from './refresh-awareness.use-case'

vi.mock('../observe-awareness', () => ({
  observeAwareness: () => ({ observations: [], evaluatedKinds: ['shift'] }),
}))
vi.mock('@tides/awareness-engine', async () => ({
  ...(await vi.importActual<typeof import('@tides/awareness-engine')>('@tides/awareness-engine')),
  deriveHypotheses: ({ previous }: { previous: Hypothesis[] }) => ({ hypotheses: previous }),
}))

const EVENTS: AwarenessEvent[] = [checkInEvent('a', '2026-10-17', 1), checkInEvent('b', '2026-10-18', 2)]

const setup = (overrides: Partial<RefreshAwarenessDeps> = {}) => {
  const retention = new FakeAwarenessRetention()
  const loadEvents = vi.fn(async () => ({ events: EVENTS }))
  const states = new FakeAwarenessStates({})
  const deps: RefreshAwarenessDeps = {
    repository: new FakeAwarenessRepository(),
    states,
    consents: new FakeAwarenessConsents(),
    retention,
    featureEnabled: () => true,
    loadEvents,
    now: () => NOW,
    ...overrides,
  }
  return {
    retention,
    loadEvents,
    states,
    refresh: () => new RefreshAwarenessUseCase(deps).execute({ userId: 'user-1', localDay: TODAY }),
  }
}

describe('[RefreshAwarenessUseCase] consent', () => {
  it('Given the server flag off, should return before loading events or writing', async () => {
    const { refresh, loadEvents, states, retention } = setup({ featureEnabled: () => false })

    await refresh()

    expect(loadEvents).not.toHaveBeenCalled()
    expect(states.saves).toEqual([])
    expect(retention.pruned).toEqual([{ userId: 'user-1', cutoff: new Date('2026-04-21T12:00:00.000Z') }])
  })

  it.each([
    ['withdrawn', new FakeAwarenessConsents({ standing: 'withdrawn' })],
    ['never chosen', new FakeAwarenessConsents({ standing: 'never-chosen' })],
    ['for an account under 16', new FakeAwarenessConsents({ birthDate: new Date('2012-01-01T00:00:00.000Z') })],
  ])('Given consent %s, should return before loading events or writing', async (_label, consents) => {
    const { refresh, loadEvents, states, retention } = setup({ consents })

    await refresh()

    expect(loadEvents).not.toHaveBeenCalled()
    expect(states.saves).toEqual([])
  })
})

describe('[RefreshAwarenessUseCase] missing state', () => {
  it('Given no state row with effective consent, should refresh without a GET first', async () => {
    const states = new FakeAwarenessStates(null)
    const { refresh, loadEvents } = setup({ states })

    await refresh()

    expect(loadEvents).toHaveBeenCalledTimes(1)
    expect(states.saves).toEqual([{ associationsRunDay: TODAY }])
  })

  it('Given a state row, should run', async () => {
    const { refresh, loadEvents } = setup({ states: new FakeAwarenessStates({}) })

    await refresh()

    expect(loadEvents).toHaveBeenCalledTimes(1)
  })

  it('Given Clear removes the state row, should keep refreshing on subsequent check-ins', async () => {
    const states = new FakeAwarenessStates(null)
    const { refresh, loadEvents } = setup({ states })

    await refresh()
    expect(loadEvents).toHaveBeenCalledTimes(1)

    states.record = null
    await refresh()

    expect(loadEvents).toHaveBeenCalledTimes(2)
  })
})

describe('[RefreshAwarenessUseCase] a long-standing withdrawal', () => {
  it('Given the switch off for 200 days, should not erase on a refresh because erasure happened at the withdrawal', async () => {
    const { refresh, retention, loadEvents } = setup({
      consents: new FakeAwarenessConsents({ standing: 'withdrawn', withdrawnAt: new Date(NOW.getTime() - 200 * 86_400_000) }),
    })

    await refresh()

    expect(retention.erased).toEqual([])
    expect(loadEvents).not.toHaveBeenCalled()
  })

  it('Given a grant stored under any version label, should load the events', async () => {
    const { refresh, loadEvents } = setup({ consents: new FakeAwarenessConsents({ version: 'awareness-consent:0' }) })

    await refresh()

    expect(loadEvents).toHaveBeenCalledTimes(1)
  })
})

describe('[RefreshAwarenessUseCase] prune', () => {
  it('Given a refresh, should prune closed records older than 180 days and orphaned claims at the top', async () => {
    const { refresh, retention } = setup()

    await refresh()

    expect(retention.pruned).toEqual([{ userId: 'user-1', cutoff: new Date('2026-04-21T12:00:00.000Z') }])
    expect(retention.orphanPrunes).toEqual(['user-1'])
  })

  it('Given the server flag off, should still prune', async () => {
    const { refresh, retention } = setup({ featureEnabled: () => false })

    await refresh()

    expect(retention.pruned).toEqual([{ userId: 'user-1', cutoff: new Date('2026-04-21T12:00:00.000Z') }])
  })

  it('Given a successful refresh, should not prune a second time after saving', async () => {
    const { refresh, retention } = setup()

    await refresh()

    expect(retention.pruned).toHaveLength(1)
  })

  it('Given a failing prune, should log, not throw, and still refresh', async () => {
    const { refresh, loadEvents } = setup({
      retention: {
        eraseAll: async () => undefined,
        pruneClosedBefore: async () => {
          throw new Error('db down')
        },
        pruneOrphanedClaims: async () => undefined,
      },
    })

    await expect(refresh()).resolves.toBeUndefined()
    expect(loadEvents).toHaveBeenCalledTimes(1)
  })
})

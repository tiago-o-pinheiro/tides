import { describe, expect, it, vi } from 'vitest'
import type { AwarenessEvent, Hypothesis } from '@tides/awareness-engine'
import { FakeAwarenessRepository, FakeAwarenessStates, NOW, TODAY, checkInEvent, hypothesis, consentedOnForRefresh } from '../awareness.fixtures'
import { RefreshAwarenessUseCase, type RefreshAwarenessDeps } from './refresh-awareness.use-case'

const observeSpy = vi.hoisted(() => vi.fn())
const deriveSpy = vi.hoisted(() => vi.fn())

vi.mock('../observe-awareness', () => ({ observeAwareness: observeSpy }))
vi.mock('@tides/awareness-engine', async () => ({
  ...(await vi.importActual<typeof import('@tides/awareness-engine')>('@tides/awareness-engine')),
  deriveHypotheses: deriveSpy,
}))

const EVENTS: AwarenessEvent[] = [checkInEvent('a', '2026-10-16', 1), checkInEvent('b', '2026-10-17', 2), checkInEvent('c', '2026-10-17', 3)]

const setup = (overrides: Partial<RefreshAwarenessDeps> = {}, stored: Hypothesis[] = []) => {
  const repository = new FakeAwarenessRepository(stored)
  const states = new FakeAwarenessStates({})
  const log = { error: vi.fn(), info: vi.fn() }
  const deps: RefreshAwarenessDeps = {
    repository,
    states,
    ...consentedOnForRefresh(),
    loadEvents: vi.fn(async () => ({ events: EVENTS })),
    now: () => NOW,
    ...overrides,
  }
  const refresh = (localDay = TODAY) =>
    new RefreshAwarenessUseCase(deps).execute({ userId: 'user-1', localDay, log: log as never })
  return { repository, states, log, deps, refresh }
}

const lastObserveInput = () => observeSpy.mock.calls.at(-1)![0]
const lastDeriveInput = () => deriveSpy.mock.calls.at(-1)![0]

describe('[RefreshAwarenessUseCase]', () => {
  const resetMocks = () => {
    observeSpy.mockReset().mockImplementation(({ includeAssociations }: { includeAssociations: boolean }) => ({
      observations: [],
      evaluatedKinds: includeAssociations ? ['shift', 'label-shift', 'association'] : ['shift', 'label-shift'],
    }))
    deriveSpy.mockReset().mockImplementation(({ previous }: { previous: Hypothesis[] }) => ({ hypotheses: previous }))
  }

  it('Given no events, should return without touching the stored state', async () => {
    resetMocks()
    const { repository, states, refresh } = setup({ loadEvents: vi.fn(async () => ({ events: [] })) })

    await refresh()

    expect(observeSpy).not.toHaveBeenCalled()
    expect(repository.saved).toEqual([])
    expect(states.saves).toEqual([])
  })

  it('Given the lookback, should load events from 180 days before now', async () => {
    resetMocks()
    const { deps, refresh } = setup()

    await refresh()

    const since = (deps.loadEvents as ReturnType<typeof vi.fn>).mock.calls[0]![1] as Date
    expect(since.toISOString()).toBe('2026-04-21T12:00:00.000Z')
  })

  it('Given the pipeline inputs, should seed per user and pass the instant, local day and active days', async () => {
    resetMocks()
    const { refresh } = setup()

    await refresh()

    expect(lastObserveInput()).toMatchObject({ asOf: NOW.toISOString(), seed: 'awareness:user-1' })
    expect(lastDeriveInput()).toMatchObject({
      asOf: NOW.toISOString(),
      asOfDay: TODAY,
      activeDays: ['2026-10-16', '2026-10-17'],
    })
  })

  it('Given the first run, should run associations on day 0 and record the run day', async () => {
    resetMocks()
    const { states, refresh } = setup()

    await refresh('2026-10-18')

    expect(lastObserveInput().includeAssociations).toBe(true)
    expect(lastDeriveInput().evaluatedKinds).toContain('association')
    expect(states.saves).toEqual([{ associationsRunDay: '2026-10-18' }])
  })

  it.each([1, 3, 6])('Given %i days after the last run, should skip associations and not evaluate their kind', async (days) => {
    resetMocks()
    const { states, refresh } = setup()
    states.record = { associationsRunDay: '2026-10-11', echoesDay: null, echoesKey: null, previousEchoesKey: null, updatedAt: NOW }
    const day = new Date(Date.UTC(2026, 9, 11 + days)).toISOString().slice(0, 10)

    await refresh(day)

    expect(lastObserveInput().includeAssociations).toBe(false)
    expect(lastDeriveInput().evaluatedKinds).not.toContain('association')
    expect(states.saves).toEqual([])
  })

  it('Given 7 days after the last run, should run associations again', async () => {
    resetMocks()
    const { states, refresh } = setup()
    states.record = { associationsRunDay: '2026-10-11', echoesDay: null, echoesKey: null, previousEchoesKey: null, updatedAt: NOW }

    await refresh('2026-10-18')

    expect(lastObserveInput().includeAssociations).toBe(true)
    expect(states.saves).toEqual([{ associationsRunDay: '2026-10-18' }])
  })

  it('Given only some records changed, should persist only those', async () => {
    resetMocks()
    const unchanged = hypothesis({ id: 'same@x', key: 'shift:a:higher' })
    const changed = hypothesis({ id: 'move@x', key: 'shift:b:higher', support: 0.5 })
    const created = hypothesis({ id: 'new@x', key: 'shift:c:higher' })
    deriveSpy.mockImplementation(() => ({ hypotheses: [unchanged, { ...changed, support: 0.4 }, created] }))
    const { repository, refresh } = setup({}, [unchanged, changed])

    await refresh()

    expect(repository.saved).toHaveLength(1)
    expect(repository.saved[0]?.upserted.map((record) => record.id)).toEqual(['move@x', 'new@x'])
    expect(repository.saved[0]?.removedIds).toEqual([])
  })

  it('Given the same record with its keys in another order, should not count it as changed', async () => {
    resetMocks()
    const stored = hypothesis()
    const reordered = JSON.parse(JSON.stringify(Object.fromEntries(Object.entries(stored).reverse()))) as Hypothesis
    deriveSpy.mockImplementation(() => ({ hypotheses: [reordered] }))
    const { repository, refresh } = setup({}, [stored])

    await refresh()

    expect(repository.saved).toEqual([])
  })

  it('Given nothing changed, should not call saveHypotheses at all', async () => {
    resetMocks()
    const { repository, refresh } = setup({}, [hypothesis()])

    await refresh()

    expect(repository.saved).toEqual([])
  })

  it('Given a detector that throws, should log it and never throw into the dispatch chain', async () => {
    resetMocks()
    observeSpy.mockImplementation(() => {
      throw new Error('detector exploded')
    })
    const { log, repository, states, refresh } = setup()

    await expect(refresh()).resolves.toBeUndefined()

    expect(log.error).toHaveBeenCalledTimes(1)
    expect(log.error.mock.calls[0]?.[1]).toContain('[awareness:refresh]')
    expect(repository.saved).toEqual([])
    expect(states.saves).toEqual([])
  })

  it('Given a repository that fails to save, should log and leave the association run day unrecorded', async () => {
    resetMocks()
    deriveSpy.mockImplementation(() => ({ hypotheses: [hypothesis({ id: 'new@x' })] }))
    const { repository, states, log, refresh } = setup()
    repository.saveHypotheses = async () => {
      throw new Error('db down')
    }

    await expect(refresh()).resolves.toBeUndefined()

    expect(log.error).toHaveBeenCalledTimes(1)
    expect(states.saves).toEqual([])
  })

  it('Given no logger, should still swallow a failure', async () => {
    resetMocks()
    observeSpy.mockImplementation(() => {
      throw new Error('boom')
    })
    const { deps } = setup()

    await expect(new RefreshAwarenessUseCase(deps).execute({ userId: 'user-1', localDay: TODAY })).resolves.toBeUndefined()
  })

  it('Given an unreadable last run day, should treat associations as due', async () => {
    resetMocks()
    const { states, refresh } = setup()
    states.record = { associationsRunDay: 'garbage', echoesDay: null, echoesKey: null, previousEchoesKey: null, updatedAt: NOW }

    await refresh()

    expect(lastObserveInput().includeAssociations).toBe(true)
  })
})

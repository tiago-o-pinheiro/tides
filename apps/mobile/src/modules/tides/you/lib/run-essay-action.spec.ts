import { beforeEach, describe, expect, it, vi } from 'vitest'
import { clearQueryStore, getQueryData } from '@tides/react-kit'
import { type Models } from '@tides/models'

const mocks = vi.hoisted(() => ({
  put: vi.fn(),
  delete: vi.fn(),
  states: null as { userId: string; states: unknown[] } | null,
}))

vi.mock('react-native-reanimated', () => ({
  Easing: { bezier: () => (progress: number) => progress },
}))

vi.mock('../../../../core/services/auth', () => ({
  apiClient: { put: mocks.put, delete: mocks.delete },
}))

vi.mock('../../../../core/services/cache', () => ({
  essayStatesCache: {
    read: () => mocks.states,
    write: (value: typeof mocks.states) => {
      mocks.states = value
    },
  },
  essayCatalogCache: { read: () => null, write: () => {} },
}))

import { runEssayAction } from './run-essay-action'
import { essayStatesKey, readEssayStates } from './essay-store'

const NOW = new Date(2026, 9, 7, 12)
const THIS_WEEK = new Date(2026, 9, 6, 12).toISOString()
const LAST_WEEK = new Date(2026, 9, 1, 12).toISOString()
const SERVER_MOMENT = '2026-10-07T10:00:00.123Z'

const state = (
  essayId: string,
  pinnedAt: string | null,
  dismissedAt: string | null,
  releasedAt: string | null = null,
): Models.EssayState => ({ essayId, pinnedAt, dismissedAt, releasedAt })

const seed = (...states: Models.EssayState[]): void => {
  mocks.states = { userId: 'u1', states }
}

const deferred = <T>() => {
  let resolve!: (value: T) => void
  let reject!: (reason: unknown) => void
  const promise = new Promise<T>((res, rej) => {
    resolve = res
    reject = rej
  })
  return { promise, resolve, reject }
}

const run = (action: 'keep' | 'unkeep' | 'decline' | 'restore', essayId = 'a') =>
  runEssayAction({ userId: 'u1', essayId, action, now: NOW })

describe('[runEssayAction]', () => {
  beforeEach(() => {
    clearQueryStore()
    mocks.put.mockReset()
    mocks.delete.mockReset()
    mocks.states = null
  })

  it('Given a keep, should show it at once and settle on the server’s own moment', async () => {
    const reply = deferred<Models.EssayState>()
    mocks.put.mockReturnValue(reply.promise)

    const outcome = run('keep')

    expect(readEssayStates('u1')).toEqual([state('a', NOW.toISOString(), null)])
    reply.resolve(state('a', SERVER_MOMENT, null))

    expect(await outcome).toBe('saved')
    expect(readEssayStates('u1')).toEqual([state('a', SERVER_MOMENT, null)])
  })

  it('Given a keep, should send a body-less PUT with no JSON content type', async () => {
    mocks.put.mockResolvedValue(state('a', SERVER_MOMENT, null))

    await run('keep')

    expect(mocks.put).toHaveBeenCalledWith('/essays/a/pin', undefined, {
      headers: { 'Content-Type': null },
    })
  })

  it('Given each action, should reach its own route', async () => {
    mocks.put.mockResolvedValue(state('a', null, SERVER_MOMENT))
    mocks.delete.mockResolvedValue(state('a', null, null))

    await run('decline')
    await run('restore')
    await run('unkeep')

    expect(mocks.put).toHaveBeenCalledWith('/essays/a/dismiss', undefined, expect.anything())
    expect(mocks.delete).toHaveBeenCalledWith('/essays/a/dismiss', expect.anything())
    expect(mocks.delete).toHaveBeenCalledWith('/essays/a/pin', expect.anything())
  })

  it('Given a decline of a kept essay, should clear the pin locally as the server does', async () => {
    seed(state('a', LAST_WEEK, null))
    const reply = deferred<Models.EssayState>()
    mocks.put.mockReturnValue(reply.promise)

    const outcome = run('decline')

    expect(readEssayStates('u1')).toEqual([state('a', null, NOW.toISOString())])
    reply.resolve(state('a', null, SERVER_MOMENT))
    await outcome
  })

  it('Given a write that fails, should put the earlier record back and say so', async () => {
    seed(state('a', LAST_WEEK, null), state('b', null, LAST_WEEK))
    mocks.put.mockRejectedValue(new Error('offline'))

    const outcome = await run('decline')

    expect(outcome).toBe('failed')
    expect(readEssayStates('u1')).toEqual(
      expect.arrayContaining([state('a', LAST_WEEK, null), state('b', null, LAST_WEEK)]),
    )
    expect(readEssayStates('u1')).toHaveLength(2)
  })

  it('Given a first-ever keep that fails, should leave the essay with no record', async () => {
    mocks.put.mockRejectedValue(new Error('offline'))

    await run('keep')

    expect(readEssayStates('u1')).toEqual([])
  })

  it('Given a write to one essay, should leave every other essay’s record alone', async () => {
    seed(state('b', LAST_WEEK, null))
    mocks.put.mockResolvedValue(state('a', SERVER_MOMENT, null))

    await run('keep')

    expect(readEssayStates('u1')).toEqual(
      expect.arrayContaining([state('b', LAST_WEEK, null), state('a', SERVER_MOMENT, null)]),
    )
  })

  it('Given a keep, should persist what it shows, user-scoped', async () => {
    mocks.put.mockResolvedValue(state('a', SERVER_MOMENT, null))

    await run('keep')

    expect(mocks.states).toEqual({ userId: 'u1', states: [state('a', SERVER_MOMENT, null)] })
    expect(getQueryData(essayStatesKey('u1'))).toEqual([state('a', SERVER_MOMENT, null)])
  })

  it('Given an earlier keep being released, should ask the server to withhold it for the week and show the release', async () => {
    seed(state('a', LAST_WEEK, null))
    mocks.delete.mockResolvedValue(state('a', null, null, SERVER_MOMENT))

    await run('unkeep')

    expect(mocks.delete).toHaveBeenCalledWith('/essays/a/pin', {
      headers: { 'Content-Type': null },
      params: { withhold: 'week' },
    })
    expect(readEssayStates('u1')).toEqual([state('a', null, null, SERVER_MOMENT)])
  })

  it('Given a keep made this week being released, should send a plain unpin so the essay can return to the plate', async () => {
    seed(state('a', THIS_WEEK, null))
    mocks.delete.mockResolvedValue(state('a', null, null))

    await run('unkeep')

    expect(mocks.delete).toHaveBeenCalledWith('/essays/a/pin', {
      headers: { 'Content-Type': null },
    })
    expect(readEssayStates('u1')).toEqual([])
  })

  describe('writes to one essay', () => {
    it('Given a decline still in flight, should not send Bring it back until the decline has landed', async () => {
      const declineReply = deferred<Models.EssayState>()
      mocks.put.mockReturnValueOnce(declineReply.promise)
      mocks.delete.mockResolvedValueOnce(state('a', null, null))

      const decline = run('decline')
      const restore = run('restore')
      await Promise.resolve()
      await Promise.resolve()

      expect(mocks.put).toHaveBeenCalledTimes(1)
      expect(mocks.delete).not.toHaveBeenCalled()

      declineReply.resolve(state('a', null, SERVER_MOMENT))
      await decline
      await restore

      expect(mocks.delete).toHaveBeenCalledTimes(1)
      const [putOrder] = mocks.put.mock.invocationCallOrder
      const [deleteOrder] = mocks.delete.mock.invocationCallOrder
      expect(putOrder!).toBeLessThan(deleteOrder!)
      expect(readEssayStates('u1')).toEqual([])
    })

    it('Given two taps in a row, should keep showing the later intent while the first is on the wire', async () => {
      const keepReply = deferred<Models.EssayState>()
      mocks.put.mockReturnValueOnce(keepReply.promise)
      mocks.delete.mockResolvedValueOnce(state('a', null, null))

      const keep = run('keep')
      const unkeep = run('unkeep')
      expect(readEssayStates('u1')).toEqual([])

      keepReply.resolve(state('a', SERVER_MOMENT, null))
      await keep
      expect(readEssayStates('u1')).toEqual([])
      await unkeep
      expect(readEssayStates('u1')).toEqual([])
    })

    it('Given a decline and a Bring it back that both fail, should return to what the server last confirmed, not to the unsaved decline', async () => {
      mocks.put.mockRejectedValue(new Error('offline'))
      mocks.delete.mockRejectedValue(new Error('offline'))

      const decline = run('decline')
      const restore = run('restore')

      expect(await decline).toBe('failed')
      expect(await restore).toBe('failed')
      expect(readEssayStates('u1')).toEqual([])
      expect(mocks.states).toEqual({ userId: 'u1', states: [] })
    })

    it('Given a keep and a stop-keeping that both fail, should leave no phantom kept row', async () => {
      mocks.put.mockRejectedValue(new Error('offline'))
      mocks.delete.mockRejectedValue(new Error('offline'))

      await Promise.all([run('keep'), run('unkeep')])

      expect(readEssayStates('u1')).toEqual([])
    })

    it('Given a confirmed state on the server, should roll back to it when a later write fails', async () => {
      seed(state('a', LAST_WEEK, null))
      mocks.put.mockRejectedValue(new Error('offline'))

      const outcome = await run('decline')

      expect(outcome).toBe('failed')
      expect(readEssayStates('u1')).toEqual([state('a', LAST_WEEK, null)])
    })

    it('Given a first write that fails and a second that lands, should settle on what the server returned for the second', async () => {
      mocks.put.mockRejectedValueOnce(new Error('offline'))
      mocks.delete.mockResolvedValueOnce(state('a', null, null))

      const results = await Promise.all([run('decline'), run('restore')])

      expect(results).toEqual(['failed', 'saved'])
      expect(readEssayStates('u1')).toEqual([])
    })

    it('Given writes to two different essays, should not make one wait for the other', async () => {
      const neverLands = deferred<Models.EssayState>()
      mocks.put.mockReturnValueOnce(neverLands.promise)
      mocks.put.mockResolvedValueOnce(state('b', SERVER_MOMENT, null))

      const slow = run('keep', 'a')
      await run('keep', 'b')

      expect(readEssayStates('u1')).toEqual(
        expect.arrayContaining([state('b', SERVER_MOMENT, null)]),
      )
      neverLands.resolve(state('a', SERVER_MOMENT, null))
      await slow
    })
  })
})

import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { createElement } from 'react'
import TestRenderer, { act } from 'react-test-renderer'
import { clearQueryStore, getQueryData } from '@tides/react-kit'
import { type Models } from '@tides/models'

const mocks = vi.hoisted(() => ({
  post: vi.fn(),
}))

vi.mock('../awareness.api', () => ({ postAwarenessClaim: mocks.post }))
vi.mock('../../../../core/services/auth', async () =>
  import('../../../../core/services/auth/auth-store'))

import { authStore } from '../../../../core/services/auth/auth-store'
import { localDateString } from '../../lib/local-date'
import { useAwarenessClaim } from './use-awareness-claim'
import { awarenessViewKey } from './use-awareness-view'

const VIEW: Models.AwarenessView = {
  impressions: [],
  setAside: [],
  echoes: { key: 'after' },
  enabled: true,
  consent: 'granted',
  offerable: true,
}

const user = (id: string): Models.User => ({ id } as Models.User)
const renderers: TestRenderer.ReactTestRenderer[] = []

const deferred = () => {
  let resolve!: (view: Models.AwarenessView) => void
  const promise = new Promise<Models.AwarenessView>((finish) => {
    resolve = finish
  })
  return { promise, resolve }
}

const harness = () => {
  let claim: ReturnType<typeof useAwarenessClaim> | null = null
  const Probe = () => {
    claim = useAwarenessClaim()
    return null
  }
  act(() => {
    renderers.push(TestRenderer.create(createElement(Probe)))
  })
  return () => claim!
}

describe('[useAwarenessClaim]', () => {
  beforeEach(() => {
    clearQueryStore()
    mocks.post.mockReset()
    authStore.setGuest()
    authStore.setAuthed(user('u1'))
  })

  afterEach(() => {
    act(() => {
      for (const renderer of renderers) renderer.unmount()
      renderers.length = 0
      authStore.setGuest()
    })
  })

  it('Given a verdict, should post it with the local day and write the returned view into the cache', async () => {
    mocks.post.mockResolvedValue(VIEW)
    const today = localDateString(new Date())

    const claim = harness()()
    let outcome: unknown
    await act(async () => {
      outcome = await claim('shift:mood.weight:higher', 'confirm')
    })

    expect(mocks.post).toHaveBeenCalledWith(
      today,
      { key: 'shift:mood.weight:higher', verdict: 'confirm' },
      authStore.getSessionSignal(),
    )
    expect(getQueryData(awarenessViewKey('u1', today))).toEqual(VIEW)
    expect(outcome).toMatchObject({ kind: 'applied', view: VIEW })
  })

  it('Given the request fails, should leave the cache alone and report the failure quietly', async () => {
    mocks.post.mockRejectedValue(new Error('offline'))

    const claim = harness()()
    let outcome: unknown
    await act(async () => {
      outcome = await claim('k', 'reject')
    })

    expect(outcome).toEqual({ kind: 'failed' })
    expect(getQueryData(awarenessViewKey('u1', localDateString(new Date())))).toBeUndefined()
  })

  it('Given no user, should send nothing and report failed', async () => {
    authStore.setGuest()

    const claim = harness()()
    let outcome: unknown
    await act(async () => {
      outcome = await claim('k', 'undo')
    })

    expect(mocks.post).not.toHaveBeenCalled()
    expect(outcome).toEqual({ kind: 'failed' })
  })

  it('Given Undo, should send undo as the verdict', async () => {
    mocks.post.mockResolvedValue(VIEW)

    const claim = harness()()
    await act(async () => {
      await claim('k', 'undo')
    })

    expect(mocks.post.mock.calls[0]?.[1]).toEqual({ key: 'k', verdict: 'undo' })
  })

  it.each(['u2', 'u1'])('Given a pending Confirm and queued Undo, should cancel both across sign-out and sign-in as %s', async (nextUserId) => {
    const pending = deferred()
    mocks.post.mockReturnValueOnce(pending.promise)
    const readClaim = harness()
    const staleClaim = readClaim()
    const signal = authStore.getSessionSignal()
    const confirm = staleClaim('k', 'confirm')
    const undo = staleClaim('k', 'undo')
    await act(async () => { await Promise.resolve() })
    expect(mocks.post).toHaveBeenCalledTimes(1)

    act(() => {
      authStore.setGuest()
      clearQueryStore()
      authStore.setAuthed(user(nextUserId))
    })

    expect(signal.aborted).toBe(true)
    expect(await confirm).toEqual({ kind: 'failed' })
    expect(await undo).toEqual({ kind: 'failed' })
    expect(await staleClaim('stale', 'reject')).toEqual({ kind: 'failed' })
    expect(mocks.post).toHaveBeenCalledTimes(1)

    mocks.post.mockResolvedValueOnce(VIEW)
    await act(async () => {
      expect(await readClaim()('new-session', 'confirm')).toMatchObject({ kind: 'applied' })
    })
    expect(mocks.post).toHaveBeenCalledTimes(2)

    clearQueryStore()
    pending.resolve(VIEW)
    await act(async () => { await pending.promise })
    const today = localDateString(new Date())
    expect(getQueryData(awarenessViewKey('u1', today))).toBeUndefined()
    expect(getQueryData(awarenessViewKey(nextUserId, today))).toBeUndefined()
  })

  it('Given two mounted consumers in one session, should serialize their answers', async () => {
    const pending = deferred()
    mocks.post.mockReturnValueOnce(pending.promise).mockResolvedValueOnce(VIEW)
    const firstClaim = harness()()
    const secondClaim = harness()()
    const confirm = firstClaim('k', 'confirm')
    const undo = secondClaim('k', 'undo')

    await act(async () => { await Promise.resolve() })
    expect(mocks.post).toHaveBeenCalledTimes(1)

    pending.resolve(VIEW)
    await act(async () => {
      expect(await confirm).toMatchObject({ kind: 'applied', drained: false })
      expect(await undo).toMatchObject({ kind: 'applied', drained: true })
    })
    expect(mocks.post.mock.calls.map((call) => call[1].verdict)).toEqual(['confirm', 'undo'])
  })
})

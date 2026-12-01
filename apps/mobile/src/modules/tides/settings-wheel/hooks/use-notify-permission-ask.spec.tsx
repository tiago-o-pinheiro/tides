import { describe, expect, it, vi } from 'vitest'
import { createElement } from 'react'
import TestRenderer, { act } from 'react-test-renderer'
import { useNotifyPermissionAsk } from './use-notify-permission-ask'

const createDeferred = <T,>() => {
  let resolve!: (value: T) => void
  let reject!: (error: unknown) => void
  const promise = new Promise<T>((res, rej) => {
    resolve = res
    reject = rej
  })
  return { promise, resolve, reject }
}

describe('[useNotifyPermissionAsk]', () => {
  it('Given a tap while a request is already in flight, should ignore the second tap', async () => {
    const deferred = createDeferred<void>()
    const requestPermission = vi.fn(() => deferred.promise)
    let latest: ReturnType<typeof useNotifyPermissionAsk>

    act(() => {
      TestRenderer.create(
        createElement(() => {
          latest = useNotifyPermissionAsk({ requestPermission })
          return null
        }),
      )
    })

    act(() => {
      latest.ask()
    })
    act(() => {
      latest.ask()
    })

    expect(requestPermission).toHaveBeenCalledTimes(1)
    expect(latest!.askPending).toBe(true)

    await act(async () => {
      deferred.resolve()
      await Promise.resolve()
      await Promise.resolve()
    })

    expect(latest!.askPending).toBe(false)
  })

  it('Given two ask() calls in the same tick, should still request permission only once', async () => {
    const deferred = createDeferred<void>()
    const requestPermission = vi.fn(() => deferred.promise)
    let latest: ReturnType<typeof useNotifyPermissionAsk>

    act(() => {
      TestRenderer.create(
        createElement(() => {
          latest = useNotifyPermissionAsk({ requestPermission })
          return null
        }),
      )
    })

    act(() => {
      latest.ask()
      latest.ask()
    })

    expect(requestPermission).toHaveBeenCalledTimes(1)

    await act(async () => {
      deferred.resolve()
      await Promise.resolve()
      await Promise.resolve()
    })
  })

  it('Given the request rejects, should still clear the in-flight guard', async () => {
    const deferred = createDeferred<void>()
    const requestPermission = vi.fn(() => deferred.promise)
    let latest: ReturnType<typeof useNotifyPermissionAsk>

    act(() => {
      TestRenderer.create(
        createElement(() => {
          latest = useNotifyPermissionAsk({ requestPermission })
          return null
        }),
      )
    })

    act(() => {
      latest.ask()
    })
    expect(latest!.askPending).toBe(true)

    await act(async () => {
      deferred.reject(new Error('boom'))
      await Promise.resolve()
      await Promise.resolve()
    })

    expect(latest!.askPending).toBe(false)
    expect(requestPermission).toHaveBeenCalledTimes(1)
  })
})

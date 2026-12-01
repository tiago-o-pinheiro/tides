import { createElement, Fragment, type ReactNode } from 'react'
import { act, create, type ReactTestRenderer } from 'react-test-renderer'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { useQuery, type UseQueryOptions, type UseQueryResult } from './use-query'
import { clearQueryStore, invalidateQueries, setQueryData } from './query-store'

const flush = async (): Promise<void> => {
  await act(async () => {
    await Promise.resolve()
    await Promise.resolve()
  })
}

const renderHook = <T,>(
  hook: () => UseQueryResult<T>,
): { result: { current: UseQueryResult<T> }; renderer: ReactTestRenderer } => {
  const result = { current: undefined as unknown as UseQueryResult<T> }
  const Probe = (): ReactNode => {
    result.current = hook()
    return null
  }
  let renderer!: ReactTestRenderer
  act(() => {
    renderer = create(createElement(Probe))
  })
  return { result, renderer }
}

const renderQuery = <T,>(
  initialProps: UseQueryOptions<T>,
): {
  result: { current: UseQueryResult<T> }
  renders: Array<UseQueryResult<T>>
  rerender: (props: UseQueryOptions<T>) => void
  unmount: () => void
} => {
  const result = { current: undefined as unknown as UseQueryResult<T> }
  const renders: Array<UseQueryResult<T>> = []
  const Probe = (props: UseQueryOptions<T>): ReactNode => {
    const value = useQuery<T>(props)
    result.current = value
    renders.push(value)
    return null
  }
  let renderer!: ReactTestRenderer
  act(() => {
    renderer = create(createElement(Probe, initialProps))
  })
  return {
    result,
    renders,
    rerender: (props) => {
      act(() => {
        renderer.update(createElement(Probe, props))
      })
    },
    unmount: () => {
      act(() => {
        renderer.unmount()
      })
    },
  }
}

describe('[useQuery]', () => {
  beforeEach(() => {
    clearQueryStore()
  })

  afterEach(() => {
    clearQueryStore()
  })

  it('Given an enabled query, when invalidate() is called, should refetch and settle on the fresh value', async () => {
    const queryFn = vi
      .fn<() => Promise<number>>()
      .mockResolvedValueOnce(1)
      .mockResolvedValueOnce(2)

    const { result } = renderHook(() =>
      useQuery<number>({ queryKey: ['count'], queryFn }),
    )

    await flush()
    expect(queryFn).toHaveBeenCalledTimes(1)
    expect(result.current.data).toBe(1)
    expect(result.current.isLoading).toBe(false)

    act(() => {
      result.current.invalidate()
    })

    await flush()
    expect(queryFn).toHaveBeenCalledTimes(2)
    expect(result.current.data).toBe(2)
    expect(result.current.isLoading).toBe(false)
  })

  it('Given a disabled query, when invalidate() is called, should not refetch', async () => {
    const queryFn = vi.fn<() => Promise<number>>().mockResolvedValue(1)

    const { result } = renderHook(() =>
      useQuery<number>({ queryKey: ['count-disabled'], queryFn, enabled: false }),
    )

    await flush()
    expect(queryFn).not.toHaveBeenCalled()

    act(() => {
      result.current.invalidate()
    })

    await flush()
    expect(queryFn).not.toHaveBeenCalled()
  })

  it('Given a disabled query whose key already holds store data, should report isSuccess false so an effect keyed on it cannot run', async () => {
    setQueryData(['store-resident'], 42)
    const queryFn = vi.fn<() => Promise<number>>().mockResolvedValue(99)

    const { result } = renderHook(() =>
      useQuery<number>({ queryKey: ['store-resident'], queryFn, enabled: false }),
    )

    await flush()
    expect(queryFn).not.toHaveBeenCalled()
    expect(result.current.data).toBe(42)
    expect(result.current.isSuccess).toBe(false)
  })

  it('Given a query that succeeded while enabled, when it is then disabled, should stop reporting isSuccess', async () => {
    const queryFn = vi.fn<() => Promise<number>>().mockResolvedValue(3)
    const query = renderQuery<number>({ queryKey: ['then-disabled'], queryFn })

    await flush()
    expect(query.result.current.isSuccess).toBe(true)

    query.rerender({ queryKey: ['then-disabled'], queryFn, enabled: false })

    expect(query.result.current.data).toBe(3)
    expect(query.result.current.isSuccess).toBe(false)
  })

  it('Given a query stuck in error, when the component unmounts and remounts, should issue exactly one retry fetch', async () => {
    const queryFn = vi
      .fn<() => Promise<number>>()
      .mockRejectedValueOnce(new Error('offline'))
      .mockResolvedValueOnce(7)

    const first = renderQuery<number>({ queryKey: ['journey'], queryFn })
    await flush()
    expect(queryFn).toHaveBeenCalledTimes(1)
    expect(first.result.current.isError).toBe(true)

    first.unmount()

    const second = renderQuery<number>({ queryKey: ['journey'], queryFn })
    await flush()

    expect(queryFn).toHaveBeenCalledTimes(2)
    expect(second.result.current.isSuccess).toBe(true)
    expect(second.result.current.data).toBe(7)
  })

  it('Given a query stuck in error, while the component stays mounted, should never refetch in a loop', async () => {
    const queryFn = vi.fn<() => Promise<number>>().mockRejectedValue(new Error('offline'))

    const { result } = renderQuery<number>({ queryKey: ['looping'], queryFn })
    await flush()
    expect(queryFn).toHaveBeenCalledTimes(1)
    expect(result.current.isError).toBe(true)

    await flush()
    await flush()
    await flush()

    expect(queryFn).toHaveBeenCalledTimes(1)
    expect(result.current.isError).toBe(true)
  })

  it('Given an error entry, when two components mount on the same key at once, should dedupe to a single fetch', async () => {
    const queryFn = vi.fn<() => Promise<number>>().mockRejectedValueOnce(new Error('offline'))
    const seed = renderQuery<number>({ queryKey: ['shared'], queryFn })
    await flush()
    expect(queryFn).toHaveBeenCalledTimes(1)
    seed.unmount()

    const retryFn = vi.fn<() => Promise<number>>().mockResolvedValue(9)
    const firstResult = { current: undefined as unknown as UseQueryResult<number> }
    const secondResult = { current: undefined as unknown as UseQueryResult<number> }

    const DualProbe = (): ReactNode => {
      firstResult.current = useQuery<number>({ queryKey: ['shared'], queryFn: retryFn })
      secondResult.current = useQuery<number>({ queryKey: ['shared'], queryFn: retryFn })
      return null
    }

    act(() => {
      create(createElement(Fragment, null, createElement(DualProbe)))
    })
    await flush()

    expect(retryFn).toHaveBeenCalledTimes(1)
    expect(firstResult.current.data).toBe(9)
    expect(secondResult.current.data).toBe(9)
  })

  it('Given a query in success or error state, refetch() should work from either', async () => {
    const okFn = vi.fn<() => Promise<number>>().mockResolvedValueOnce(1).mockResolvedValueOnce(2)
    const ok = renderQuery<number>({ queryKey: ['refetch-ok'], queryFn: okFn })
    await flush()
    expect(ok.result.current.isSuccess).toBe(true)

    act(() => {
      void ok.result.current.refetch()
    })
    await flush()
    expect(okFn).toHaveBeenCalledTimes(2)
    expect(ok.result.current.data).toBe(2)

    const failFn = vi
      .fn<() => Promise<number>>()
      .mockRejectedValueOnce(new Error('offline'))
      .mockResolvedValueOnce(3)
    const failing = renderQuery<number>({ queryKey: ['refetch-fail'], queryFn: failFn })
    await flush()
    expect(failing.result.current.isError).toBe(true)
    expect(failFn).toHaveBeenCalledTimes(1)

    act(() => {
      void failing.result.current.refetch()
    })
    await flush()
    expect(failFn).toHaveBeenCalledTimes(2)
    expect(failing.result.current.isSuccess).toBe(true)
    expect(failing.result.current.data).toBe(3)
  })

  it('Given a query in error state, invalidate() should still trigger a fresh fetch', async () => {
    const failFn = vi
      .fn<() => Promise<number>>()
      .mockRejectedValueOnce(new Error('offline'))
      .mockResolvedValueOnce(5)
    const failing = renderQuery<number>({ queryKey: ['invalidate-fail'], queryFn: failFn })
    await flush()
    expect(failing.result.current.isError).toBe(true)
    expect(failFn).toHaveBeenCalledTimes(1)

    act(() => {
      failing.result.current.invalidate()
    })
    await flush()
    expect(failFn).toHaveBeenCalledTimes(2)
    expect(failing.result.current.isSuccess).toBe(true)
    expect(failing.result.current.data).toBe(5)
  })

  it('Given a query key that changes, should never expose the previous key data — not even for one render', async () => {
    const queryFnA = vi.fn<() => Promise<string>>().mockResolvedValue('entry-A')
    const queryFnB = vi.fn<() => Promise<string>>().mockResolvedValue('entry-B')

    const query = renderQuery<string>({ queryKey: ['day', 'A'], queryFn: queryFnA })
    await flush()
    expect(query.result.current.data).toBe('entry-A')

    const beforeCount = query.renders.length
    query.rerender({ queryKey: ['day', 'B'], queryFn: queryFnB })

    const rendersSinceKeyChange = query.renders.slice(beforeCount)
    expect(rendersSinceKeyChange.length).toBeGreaterThan(0)
    for (const render of rendersSinceKeyChange) {
      expect(render.data).not.toBe('entry-A')
    }

    await flush()
    expect(query.result.current.data).toBe('entry-B')
  })

  it('Given a query key that changes, should unsubscribe from the previous key so its updates cannot leak in', async () => {
    const queryFnA = vi.fn<() => Promise<string>>().mockResolvedValue('entry-A')
    const queryFnB = vi.fn<() => Promise<string>>().mockResolvedValue('entry-B')

    const query = renderQuery<string>({ queryKey: ['leak', 'A'], queryFn: queryFnA })
    await flush()
    expect(query.result.current.data).toBe('entry-A')

    query.rerender({ queryKey: ['leak', 'B'], queryFn: queryFnB })
    await flush()
    expect(query.result.current.data).toBe('entry-B')

    act(() => {
      setQueryData(['leak', 'A'], 'stale-write')
    })

    expect(query.result.current.data).toBe('entry-B')
  })
})

describe('[useQuery] prefix invalidation from outside the component', () => {
  beforeEach(() => {
    clearQueryStore()
  })

  afterEach(() => {
    clearQueryStore()
  })

  it('Given a mounted enabled query, when invalidateQueries matches its key by prefix, should refetch on the spot', async () => {
    const queryFn = vi
      .fn<() => Promise<string>>()
      .mockResolvedValueOnce('stale')
      .mockResolvedValueOnce('fresh')
    const query = renderQuery<string>({
      queryKey: ['insights', 'active', 'user-1', 'es'],
      queryFn,
    })
    await flush()
    expect(query.result.current.data).toBe('stale')

    await act(async () => {
      invalidateQueries(['insights', 'active'])
    })
    await flush()

    expect(queryFn).toHaveBeenCalledTimes(2)
    expect(query.result.current.data).toBe('fresh')
  })

  it('Given a mounted query whose key the prefix does not match, should leave its data untouched', async () => {
    const queryFn = vi.fn<() => Promise<string>>().mockResolvedValue('daily')
    const query = renderQuery<string>({
      queryKey: ['insight', 'current', 'user-1', 'es'],
      queryFn,
    })
    await flush()

    await act(async () => {
      invalidateQueries(['insight', 'current', 'horoscope'])
    })
    await flush()

    expect(queryFn).toHaveBeenCalledTimes(1)
    expect(query.result.current.data).toBe('daily')
  })

  it('Given a disabled query, when its key is invalidated by prefix, should drop the data without refetching', async () => {
    const queryFn = vi.fn<() => Promise<string>>().mockResolvedValue('horoscope')
    const query = renderQuery<string>({
      queryKey: ['insight', 'current', 'horoscope', 'user-1', 'es'],
      queryFn,
    })
    await flush()
    query.rerender({
      queryKey: ['insight', 'current', 'horoscope', 'user-1', 'es'],
      queryFn,
      enabled: false,
    })

    await act(async () => {
      invalidateQueries(['insight', 'current', 'horoscope'])
    })
    await flush()

    expect(queryFn).toHaveBeenCalledTimes(1)
    expect(query.result.current.data).toBeUndefined()
  })
})

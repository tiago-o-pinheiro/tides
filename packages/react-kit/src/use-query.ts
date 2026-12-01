import { useCallback, useEffect, useRef, useState } from 'react'
import { queryStore, type QueryKey, type QueryState } from './query-store'

export interface UseQueryOptions<T> {
  queryKey: QueryKey
  queryFn: () => Promise<T>
  enabled?: boolean
}

export interface UseQueryResult<T> {
  data: T | undefined
  error: unknown
  isLoading: boolean
  /**
   * False whenever `enabled` is false, even if the store already holds a
   * successful entry for this key. A disabled call site made no request, so an
   * effect keyed on this flag must not run — see `data` for what the store holds.
   */
  isSuccess: boolean
  isError: boolean
  refetch: () => Promise<void>
  invalidate: () => void
}

export const useQuery = <T>(options: UseQueryOptions<T>): UseQueryResult<T> => {
  const { queryKey, queryFn, enabled = true } = options

  const queryFnRef = useRef(queryFn)
  queryFnRef.current = queryFn

  const enabledRef = useRef(enabled)
  enabledRef.current = enabled

  const stableKey = queryKey.join(' ')

  const [state, setState] = useState<QueryState<T>>(() => queryStore.getState<T>(queryKey))
  const [renderedKey, setRenderedKey] = useState(stableKey)

  let renderState = state
  if (stableKey !== renderedKey) {
    renderState = queryStore.getState<T>(queryKey)
    setRenderedKey(stableKey)
    setState(renderState)
  }

  useEffect(() => {
    // This listener re-fires on every store notification, including the
    // loading->error transition itself — admitting 'error' here would retry
    // in a loop. Error retries are only admitted on mount/key-change below.
    const update = (): void => {
      const current = queryStore.getState<T>(queryKey)
      setState(current)
      if (current.status === 'idle' && enabledRef.current) {
        void queryStore.fetch(queryKey, queryFnRef.current)
      }
    }
    update()
    const unsubscribe = queryStore.subscribe(queryKey, update)
    return unsubscribe
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [stableKey])

  useEffect(() => {
    if (!enabled) return
    const status = queryStore.getState<T>(queryKey).status
    if (status === 'idle' || status === 'error') {
      void queryStore.fetch(queryKey, queryFnRef.current)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [stableKey, enabled])

  const refetch = useCallback(async () => {
    await queryStore.fetch(queryKey, queryFnRef.current)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [stableKey])

  const invalidate = useCallback(() => {
    queryStore.invalidate(queryKey)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [stableKey])

  return {
    data: renderState.data,
    error: renderState.error,
    isLoading: renderState.status === 'loading' || (renderState.status === 'idle' && enabled),
    isSuccess: enabled && renderState.status === 'success',
    isError: renderState.status === 'error',
    refetch,
    invalidate,
  }
}

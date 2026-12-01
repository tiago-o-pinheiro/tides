import { useEffect, useId, useRef } from 'react'
import type { QueryKey, UseQueryResult } from '@tides/react-kit'
import { isUnreachable } from '../http-errors'
import { syncStore, type SyncStatus } from './sync-store'
import { isStale, syncTimeOf } from './sync-time'

export const useReportSync = <T>(
  label: string,
  queryKey: QueryKey,
  query: UseQueryResult<T>,
): void => {
  const id = useId()
  const key = queryKey.join(' ')
  const { data, error, isError, isLoading, refetch } = query
  const syncedAt = syncTimeOf(data)
  const status: SyncStatus = isLoading ? 'loading' : isError ? 'error' : 'ready'
  const unreachable = isError && isUnreachable(error)

  useEffect(() => {
    syncStore.report(id, { key, label, syncedAt, status, unreachable, refetch })
  }, [id, key, label, syncedAt, status, unreachable, refetch])

  useEffect(() => () => syncStore.remove(id), [id])

  const checkedOnMount = useRef(false)
  useEffect(() => {
    if (checkedOnMount.current || syncedAt === null) return
    checkedOnMount.current = true
    if (isStale(syncedAt, new Date())) void refetch()
  }, [syncedAt, refetch])
}

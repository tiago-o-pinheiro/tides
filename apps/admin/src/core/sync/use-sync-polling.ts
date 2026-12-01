import { useEffect } from 'react'
import { syncStore } from './sync-store'
import { REFRESH_INTERVAL_MS, isStale, oldestSyncTime } from './sync-time'

export const useSyncPolling = (): void => {
  useEffect(() => {
    let intervalId: ReturnType<typeof setInterval> | null = null
    const refresh = () => void syncStore.refetchAll()

    const start = () => {
      if (intervalId === null) intervalId = setInterval(refresh, REFRESH_INTERVAL_MS)
    }
    const stop = () => {
      if (intervalId === null) return
      clearInterval(intervalId)
      intervalId = null
    }
    const handleVisibilityChange = () => {
      if (document.hidden) {
        stop()
        return
      }
      const oldest = oldestSyncTime(syncStore.entries().map((entry) => entry.syncedAt))
      if (isStale(oldest, new Date())) refresh()
      start()
    }

    if (!document.hidden) start()
    document.addEventListener('visibilitychange', handleVisibilityChange)
    return () => {
      stop()
      document.removeEventListener('visibilitychange', handleVisibilityChange)
    }
  }, [])
}

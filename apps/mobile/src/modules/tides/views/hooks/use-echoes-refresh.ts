import { useState } from 'react'

export type UseEchoesRefreshResult = {
  refreshing: boolean
  handleRefresh: () => Promise<void>
}

export const useEchoesRefresh = (
  refetchInsights: () => Promise<void>,
  retryHoroscope: () => Promise<void>,
): UseEchoesRefreshResult => {
  const [refreshing, setRefreshing] = useState(false)

  const handleRefresh = async (): Promise<void> => {
    setRefreshing(true)
    try {
      await Promise.all([refetchInsights(), retryHoroscope()])
    } finally {
      setRefreshing(false)
    }
  }

  return { refreshing, handleRefresh }
}

import { useEffect, useState } from 'react'
import { InteractionManager } from 'react-native'
import { dailyBeatsCache } from '../../../../../core/services/cache'
import { useLocalDayNow } from '../../../hooks/use-local-day-now'
import { claimDayLineReveal } from '../../../lib/daily-beats'
import { localDateString } from '../../../lib/local-date'

export const useDayLineReveal = (): boolean | null => {
  const dayKey = localDateString(useLocalDayNow())
  const [firstOpenToday, setFirstOpenToday] = useState<boolean | null>(null)

  useEffect(() => {
    let cancelled = false
    const claim = () => {
      if (!cancelled) setFirstOpenToday(claimDayLineReveal(dayKey))
    }
    const task = InteractionManager.runAfterInteractions(() => {
      if (dailyBeatsCache.isHydrated()) {
        claim()
        return
      }
      void dailyBeatsCache.whenHydrated().then(claim)
    })
    return () => {
      cancelled = true
      task.cancel()
    }
  }, [dayKey])

  return firstOpenToday
}

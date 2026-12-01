import { useEffect, useState } from 'react'
import { AppState } from 'react-native'
import { getTimeOfDay, type TimeOfDay } from '@tides/astro'
import { getLocalDayRange } from '../../../modules/tides/hooks/use-local-day-range'

export const useTimeOfDayRefresh = (): TimeOfDay => {
  const [timeOfDay, setTimeOfDay] = useState<TimeOfDay>(() => getTimeOfDay(new Date()))
  const [, setLocalDayFrom] = useState<string>(() => getLocalDayRange().from)

  useEffect(() => {
    const refresh = () => {
      const next = getTimeOfDay(new Date())
      setTimeOfDay((prev) => (prev === next ? prev : next))
      const nextDayFrom = getLocalDayRange().from
      setLocalDayFrom((prev) => (prev === nextDayFrom ? prev : nextDayFrom))
    }
    const intervalId = setInterval(refresh, 5 * 60 * 1000)
    const sub = AppState.addEventListener('change', (nextAppState) => {
      if (nextAppState === 'active') refresh()
    })
    return () => {
      clearInterval(intervalId)
      sub.remove()
    }
  }, [])

  return timeOfDay
}

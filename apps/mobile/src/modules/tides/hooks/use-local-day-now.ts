import { useEffect, useState } from 'react'
import { useAppActive } from '../../../common/components/ambient-motion/hooks/use-app-active'
import { localDateString } from '../lib/local-date'

export const useLocalDayNow = (): Date => {
  const appActive = useAppActive()
  const [now, setNow] = useState(() => new Date())

  useEffect(() => {
    if (!appActive) return
    const foregroundNow = new Date()
    setNow((current) =>
      localDateString(current) === localDateString(foregroundNow) ? current : foregroundNow,
    )
  }, [appActive])

  useEffect(() => {
    if (!appActive) return
    const current = new Date()
    const midnight = new Date(current.getFullYear(), current.getMonth(), current.getDate() + 1)
    const timer = setTimeout(() => setNow(new Date()), midnight.getTime() - current.getTime())
    return () => clearTimeout(timer)
  }, [appActive, now])

  return now
}

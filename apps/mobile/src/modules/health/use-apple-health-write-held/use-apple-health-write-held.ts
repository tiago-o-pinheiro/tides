import { useEffect, useState } from 'react'
import { readAppleHealthWriteHeld } from '../apple-health-pref'
import { useAppleHealth } from '../use-apple-health'

export const useAppleHealthWriteHeld = (): boolean => {
  const { status } = useAppleHealth()
  const [markerSet, setMarkerSet] = useState(false)

  useEffect(() => {
    let cancelled = false
    void readAppleHealthWriteHeld().then((held) => {
      if (!cancelled) setMarkerSet(held)
    })
    return () => {
      cancelled = true
    }
  }, [status])

  return status === 'on' || markerSet
}

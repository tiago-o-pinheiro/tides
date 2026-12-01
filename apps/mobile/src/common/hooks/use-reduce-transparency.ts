import { useEffect, useState } from 'react'
import { AccessibilityInfo, Platform } from 'react-native'


export const useReduceTransparency = () => {
  const [reduceTransparency, setReduceTransparency] = useState(false)

  useEffect(() => {
    if (Platform.OS !== 'ios') return

    let cancelled = false
    AccessibilityInfo.isReduceTransparencyEnabled()
      .then((value) => {
        if (!cancelled) setReduceTransparency(value)
      })
      .catch(() => {})
    const sub = AccessibilityInfo.addEventListener(
      'reduceTransparencyChanged',
      (value: boolean) => {
        if (!cancelled) setReduceTransparency(value)
      },
    )
    return () => {
      cancelled = true
      sub.remove()
    }
  }, [])

  return reduceTransparency
}

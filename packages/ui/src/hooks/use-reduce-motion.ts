import { useEffect, useState } from 'react'
import { AccessibilityInfo } from 'react-native'


export const useReduceMotion = () => {
  const [reduceMotion, setReduceMotion] = useState(false)

  useEffect(() => {
    let cancelled = false
    AccessibilityInfo.isReduceMotionEnabled()
      .then((value) => {
        if (!cancelled) setReduceMotion(value)
      })
      .catch(() => {})
    const sub = AccessibilityInfo.addEventListener(
      'reduceMotionChanged',
      (value: boolean) => {
        if (!cancelled) setReduceMotion(value)
      },
    )
    return () => {
      cancelled = true
      sub.remove()
    }
  }, [])

  return reduceMotion
}

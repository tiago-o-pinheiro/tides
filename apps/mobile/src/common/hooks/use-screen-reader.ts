import { useEffect, useState } from 'react'
import { AccessibilityInfo } from 'react-native'

export const useScreenReader = (): boolean => {
  const [enabled, setEnabled] = useState(false)

  useEffect(() => {
    let cancelled = false
    AccessibilityInfo.isScreenReaderEnabled()
      .then((value) => {
        if (!cancelled) setEnabled(value)
      })
      .catch(() => {})
    const subscription = AccessibilityInfo.addEventListener(
      'screenReaderChanged',
      (value: boolean) => {
        if (!cancelled) setEnabled(value)
      },
    )
    return () => {
      cancelled = true
      subscription.remove()
    }
  }, [])

  return enabled
}

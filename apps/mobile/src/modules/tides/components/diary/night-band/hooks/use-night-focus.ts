import { useEffect, useRef } from 'react'
import { AccessibilityInfo, findNodeHandle, type View } from 'react-native'

export const useNightFocus = (focused: boolean) => {
  const bandRef = useRef<View>(null)

  useEffect(() => {
    if (!focused) return
    const handle = findNodeHandle(bandRef.current)
    if (handle !== null) AccessibilityInfo.setAccessibilityFocus(handle)
  }, [focused])

  return bandRef
}

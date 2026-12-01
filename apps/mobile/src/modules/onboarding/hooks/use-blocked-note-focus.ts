import { useEffect, useRef } from 'react'
import { AccessibilityInfo, findNodeHandle, Platform, type View } from 'react-native'


export const useBlockedNoteFocus = (blockedLive: boolean) => {
  const ref = useRef<View>(null)

  useEffect(() => {
    if (!blockedLive || Platform.OS !== 'ios') return
    const handle = findNodeHandle(ref.current)
    if (handle !== null) AccessibilityInfo.setAccessibilityFocus(handle)
  }, [blockedLive])

  return ref
}

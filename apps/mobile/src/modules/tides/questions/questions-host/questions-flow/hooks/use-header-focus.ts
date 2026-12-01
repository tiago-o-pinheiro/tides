import { useCallback, useRef } from 'react'
import { AccessibilityInfo, findNodeHandle, type Text } from 'react-native'

export const useHeaderFocus = () => {
  const headerRef = useRef<Text | null>(null)

  const focusHeader = useCallback(() => {
    const node = findNodeHandle(headerRef.current)
    if (node === null) return
    AccessibilityInfo.setAccessibilityFocus(node)
  }, [])

  return { headerRef, focusHeader }
}

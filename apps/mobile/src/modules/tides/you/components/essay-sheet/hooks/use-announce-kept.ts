import { useEffect, useRef } from 'react'
import { AccessibilityInfo } from 'react-native'
import { useTranslate } from '../../../../../language'

export const useAnnounceKept = (isKept: boolean, visible: boolean): void => {
  const t = useTranslate()
  const previous = useRef(isKept)

  useEffect(() => {
    if (!visible) {
      previous.current = isKept
      return
    }
    if (previous.current === isKept) return
    previous.current = isKept
    AccessibilityInfo.announceForAccessibility(
      t(isKept ? 'you.essay.announce.kept' : 'you.essay.announce.unkept'),
    )
  }, [isKept, visible, t])
}

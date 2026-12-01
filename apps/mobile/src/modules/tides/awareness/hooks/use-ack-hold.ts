import { useEffect, useRef } from 'react'
import { AccessibilityInfo, findNodeHandle, type View } from 'react-native'
import { duration } from '@tides/styleguide'
import { type AckKind } from '../lib/answer-machine'

type UseAckHoldArgs = {
  ack: AckKind | null
  onExpire: () => void
}

export const useAckHold = ({ ack, onExpire }: UseAckHoldArgs) => {
  const undoAreaRef = useRef<View>(null)
  const onExpireRef = useRef(onExpire)
  onExpireRef.current = onExpire

  useEffect(() => {
    if (ack === null) return
    let cancelled = false
    let timer: ReturnType<typeof setTimeout> | undefined

    AccessibilityInfo.isScreenReaderEnabled()
      .then((screenReaderOn) => {
        if (cancelled) return
        if (screenReaderOn) {
          timer = setTimeout(() => {
            const target = findNodeHandle(undoAreaRef.current)
            if (target !== null) AccessibilityInfo.setAccessibilityFocus(target)
          }, duration.normal)
          return
        }
        timer = setTimeout(() => onExpireRef.current(), duration.essayDeclineHold)
      })
      .catch(() => {})

    return () => {
      cancelled = true
      if (timer !== undefined) clearTimeout(timer)
    }
  }, [ack])

  return { undoAreaRef } as const
}

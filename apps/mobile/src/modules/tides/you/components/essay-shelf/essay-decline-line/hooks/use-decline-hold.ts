import { useEffect, useRef } from 'react'
import { AccessibilityInfo, findNodeHandle, type View } from 'react-native'
import { duration } from '@tides/styleguide'
import { useReduceMotion } from '../../../../../../../common/hooks/use-reduce-motion'

type UseDeclineHoldArgs = {
  onExpire: () => void
}

export const useDeclineHold = ({ onExpire }: UseDeclineHoldArgs) => {
  const reduceMotion = useReduceMotion()
  const restoreAreaRef = useRef<View>(null)
  const onExpireRef = useRef(onExpire)
  onExpireRef.current = onExpire

  useEffect(() => {
    let cancelled = false
    let timer: ReturnType<typeof setTimeout> | undefined
    const sheetClosedAfterMs = reduceMotion ? duration.normal : duration.slow

    AccessibilityInfo.isScreenReaderEnabled()
      .then((screenReaderOn) => {
        if (cancelled) return
        if (screenReaderOn) {
          timer = setTimeout(() => {
            const target = findNodeHandle(restoreAreaRef.current)
            if (target !== null) AccessibilityInfo.setAccessibilityFocus(target)
          }, sheetClosedAfterMs)
          return
        }
        timer = setTimeout(
          () => onExpireRef.current(),
          sheetClosedAfterMs + duration.essayDeclineHold,
        )
      })
      .catch(() => {})

    return () => {
      cancelled = true
      if (timer !== undefined) clearTimeout(timer)
    }
  }, [reduceMotion])

  return { restoreAreaRef } as const
}

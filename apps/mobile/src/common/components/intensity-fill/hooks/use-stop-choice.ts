import { useCallback } from 'react'
import * as Haptics from 'expo-haptics'

export const useStopChoice = (value: number, onChange: (value: number) => void) =>
  useCallback(
    (index: number) => {
      if (index === value) return
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => {})
      onChange(index)
    },
    [value, onChange],
  )

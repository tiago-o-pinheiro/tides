import { useCallback } from 'react'
import * as Haptics from 'expo-haptics'


const fireLightHaptic = () => {
  Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => {})
}

export const useDialHaptics = () => {
  const fireBeadTapHaptic = useCallback(fireLightHaptic, [])
  const fireHoldStartHaptic = useCallback(fireLightHaptic, [])
  const fireHoldCompleteHaptic = useCallback(fireLightHaptic, [])
  return { fireBeadTapHaptic, fireHoldStartHaptic, fireHoldCompleteHaptic } as const
}

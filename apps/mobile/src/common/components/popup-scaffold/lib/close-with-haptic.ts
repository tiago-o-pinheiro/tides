import * as Haptics from 'expo-haptics'

export const closeWithHaptic = (onClose: () => void): void => {
  Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => {})
  onClose()
}

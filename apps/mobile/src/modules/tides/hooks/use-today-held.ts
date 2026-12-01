import * as Haptics from 'expo-haptics'

export const LONG_PRESS_DELAY_MS = 400

type UseTodayHeldArgs = {
  onEditEntry?: (() => void) | undefined
}

export const useTodayHeld = ({ onEditEntry }: UseTodayHeldArgs) => {
  const handleLongPress = () => {
    if (!onEditEntry) return
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => {})
    onEditEntry()
  }

  return { handleLongPress } as const
}

import { useCallback } from 'react'
import type {
  AccessibilityActionEvent,
  AccessibilityActionInfo,
  AccessibilityProps,
} from 'react-native'

type Options = {
  ready: boolean
  value: number | null
  moodWords: readonly string[]
  promptText: string
  hintIdleText: string
  hintChosenText: string
  onHoldComplete: () => void
}

const ACTIVATE_ACTION_NAME = 'activate'

const ORB_ACCESSIBILITY_ACTIONS: readonly AccessibilityActionInfo[] = [
  { name: ACTIVATE_ACTION_NAME },
]

const HIDDEN_FROM_SCREEN_READER: AccessibilityProps = {
  accessible: false,
  accessibilityElementsHidden: true,
  importantForAccessibility: 'no-hide-descendants',
}

export const useOrbAccessibility = ({
  ready,
  value,
  moodWords,
  promptText,
  hintIdleText,
  hintChosenText,
  onHoldComplete,
}: Options): AccessibilityProps => {
  const handleAccessibilityAction = useCallback(
    (event: AccessibilityActionEvent) => {
      if (event.nativeEvent.actionName !== ACTIVATE_ACTION_NAME) return
      if (value === null) return
      onHoldComplete()
    },
    [value, onHoldComplete],
  )

  if (!ready) return HIDDEN_FROM_SCREEN_READER

  const chosenWord = value === null ? undefined : moodWords[value]

  return {
    accessible: true,
    accessibilityRole: 'button',
    accessibilityLabel: chosenWord ?? promptText,
    accessibilityHint: value === null ? hintIdleText : hintChosenText,
    accessibilityActions: ORB_ACCESSIBILITY_ACTIONS,
    onAccessibilityAction: handleAccessibilityAction,
    accessibilityElementsHidden: false,
    importantForAccessibility: 'auto',
  }
}

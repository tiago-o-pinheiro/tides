import { useEffect } from 'react'
import { AppState, type AppStateStatus } from 'react-native'

type UseBackgroundDismissArgs = {
  enabled: boolean
  onBackground: () => void
}

// `inactive` fires for a Control Centre pull or an app-switcher peek; closing
// the flow on it would be brutal, so only a true `background` counts
// (spec §7.4).
export const useBackgroundDismiss = ({
  enabled,
  onBackground,
}: UseBackgroundDismissArgs): void => {
  useEffect(() => {
    if (!enabled) return
    const subscription = AppState.addEventListener(
      'change',
      (next: AppStateStatus) => {
        if (next !== 'background') return
        onBackground()
      },
    )
    return () => subscription.remove()
  }, [enabled, onBackground])
}

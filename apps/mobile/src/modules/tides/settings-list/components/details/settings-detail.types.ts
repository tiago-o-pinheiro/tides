import type { Models } from '@tides/models'
import type { SupportedLocale } from '@tides/translations'
import type { HazeApi } from '../../../../../common/components/haze-host/haze-host.types'
import type { PremiumContextValue } from '../../../../../core/services/purchases/use-premium'
import type { TranslateFn } from '../../../../language'
import type { UseNotifyPrefsResult } from '../../../../notifications'
import type { useSettingsTogglePrefs } from '../../../settings-wheel/hooks/use-settings-toggle-prefs'
import type { useRowSaveState } from '../../hooks/use-row-save-state'
import type { SettingsDetailRoute } from '../../tree/settings-sections.types'

export type SettingsDetailContext = {
  t: TranslateFn
  user: Models.User | null
  language: SupportedLocale
  setLanguage: (next: SupportedLocale) => Promise<boolean>
  premium: PremiumContextValue
  notify: UseNotifyPrefsResult
  toggles: ReturnType<typeof useSettingsTogglePrefs>
  haze: HazeApi
  rowSaveState: ReturnType<typeof useRowSaveState>
  onBack: () => void
  onOpenDetail: (route: SettingsDetailRoute) => void
  onPendingBirthStepSaved: (user: Models.User) => Promise<void>
  dismissSurface: () => void
  detailIsRoot: boolean
}

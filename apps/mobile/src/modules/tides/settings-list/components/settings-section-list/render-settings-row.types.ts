import type { Models } from '@tides/models'
import type { ColorPalette, ThemeScheme } from '@tides/styleguide'
import type { SupportedLocale } from '@tides/translations'
import type { PremiumContextValue } from '../../../../../core/services/purchases/use-premium'
import type { UseNotifyPrefsResult } from '../../../../notifications'
import type { useSettingsTogglePrefs } from '../../../settings-wheel/hooks/use-settings-toggle-prefs'
import type { TranslateFn } from '../../../../language'
import type { RowFailure } from '../../hooks/use-row-save-state'
import type { SettingsDetailRoute } from '../../tree/settings-sections.types'

export type SettingsRowContext = {
  t: TranslateFn
  language: SupportedLocale
  scheme: ThemeScheme
  colors: ColorPalette
  user: Models.User | null
  astrologyCarried: boolean
  premium: PremiumContextValue
  notify: UseNotifyPrefsResult
  toggles: ReturnType<typeof useSettingsTogglePrefs>
  ctl: number
  isSaving: (key: string) => boolean
  track: (key: string, task: () => Promise<unknown>) => void
  pulse: (key: string) => void
  failure: RowFailure
  onOpenDetail: (route: SettingsDetailRoute) => void
  onOpenPaywall?: (() => void) | undefined
}

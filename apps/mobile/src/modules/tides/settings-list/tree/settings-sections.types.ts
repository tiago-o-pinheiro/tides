import type { TranslationKey } from '@tides/translations'

export type SettingsTriggerPrefKey =
  | 'moonPhase'
  | 'moonSign'
  | 'newInsight'
  | 'dailyReminder'

export type SettingsDataToggleId = 'ai' | 'resurfacing' | 'awareness' | 'dreams' | 'appleHealth'

export type SettingsDetailRoute =
  | { kind: 'name' }
  | { kind: 'email' }
  | { kind: 'language' }
  | { kind: 'theme' }
  | { kind: 'lens' }
  | { kind: 'notify-master' }
  | { kind: 'trigger'; id: SettingsTriggerPrefKey }
  | { kind: 'hour' }
  | { kind: 'location' }
  | { kind: 'astrology-toggle' }
  | { kind: 'birth-date'; pendingEnable?: boolean }
  | { kind: 'birth-time'; pendingEnable?: boolean }
  | { kind: 'birth-place'; pendingEnable?: boolean }
  | { kind: 'birth-remove' }
  | { kind: 'data-toggle'; id: SettingsDataToggleId }
  | { kind: 'export' }
  | { kind: 'delete' }
  | { kind: 'resources' }
  | { kind: 'feedback' }
  | { kind: 'legal' }
  | { kind: 'signout' }

type SettingsRowBase = {
  id: string
  labelKey: TranslationKey
}

export type SettingsPlusRow = SettingsRowBase & {
  kind: 'plus'
  feltKey: TranslationKey
}
export type SettingsNameRow = SettingsRowBase & {
  kind: 'name'
  promptKey: TranslationKey
}
export type SettingsEmailRow = SettingsRowBase & {
  kind: 'email'
  promptKey: TranslationKey
}
export type SettingsLanguageRow = SettingsRowBase & {
  kind: 'language'
  promptKey: TranslationKey
}
export type SettingsThemeRow = SettingsRowBase & {
  kind: 'theme'
  promptKey: TranslationKey
}
export type SettingsLensRow = SettingsRowBase & {
  kind: 'lens'
  promptKey: TranslationKey
}
export type SettingsMasterRow = SettingsRowBase & {
  kind: 'master'
  promptKey: TranslationKey
}
export type SettingsTriggerRow = SettingsRowBase & {
  kind: 'trigger'
  prefKey: SettingsTriggerPrefKey
  subKey: TranslationKey
}
export type SettingsHourRow = SettingsRowBase & {
  kind: 'hour'
  subKey: TranslationKey
}
export type SettingsLocationRow = SettingsRowBase & {
  kind: 'location'
  promptKey: TranslationKey
}
export type SettingsAstrologyRow = SettingsRowBase & {
  kind: 'astrology'
}
export type SettingsDataToggleRow = SettingsRowBase & {
  kind: 'data-toggle'
  toggleId: SettingsDataToggleId
  promptKey: TranslationKey
}
export type SettingsExportRow = SettingsRowBase & {
  kind: 'export'
  promptKey: TranslationKey
}
export type SettingsDeleteRow = SettingsRowBase & {
  kind: 'delete'
  promptKey: TranslationKey
}
export type SettingsResourcesRow = SettingsRowBase & {
  kind: 'resources'
  promptKey: TranslationKey
}
export type SettingsFeedbackRow = SettingsRowBase & {
  kind: 'feedback'
  promptKey: TranslationKey
}
export type SettingsLegalRow = SettingsRowBase & {
  kind: 'legal'
  promptKey: TranslationKey
}
export type SettingsSignOutRow = SettingsRowBase & {
  kind: 'signout'
  promptKey: TranslationKey
}

export type SettingsRow =
  | SettingsPlusRow
  | SettingsNameRow
  | SettingsEmailRow
  | SettingsLanguageRow
  | SettingsThemeRow
  | SettingsLensRow
  | SettingsMasterRow
  | SettingsTriggerRow
  | SettingsHourRow
  | SettingsLocationRow
  | SettingsAstrologyRow
  | SettingsDataToggleRow
  | SettingsExportRow
  | SettingsDeleteRow
  | SettingsResourcesRow
  | SettingsFeedbackRow
  | SettingsLegalRow
  | SettingsSignOutRow

export type SettingsSectionId =
  | 'tides-plus'
  | 'account'
  | 'appearance'
  | 'reflection'
  | 'notifications'
  | 'sky'
  | 'birth'
  | 'data'
  | 'support'
  | 'legal'
  | 'session'

export type SettingsSectionDescriptor = {
  id: SettingsSectionId
  headerKey?: TranslationKey
  hintKey?: TranslationKey
  rows: ReadonlyArray<SettingsRow>
}

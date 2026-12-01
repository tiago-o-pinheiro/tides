import { type TranslationKey } from '@tides/translations'
import type { SettingsTriggerPrefKey } from '../../tree/settings-sections.types'

const TRIGGER_LABEL_KEY: Record<SettingsTriggerPrefKey, TranslationKey> = {
  moonPhase: 'you.notifications.moon-phase.label',
  moonSign: 'you.notifications.moon-sign.label',
  newInsight: 'you.notifications.new-insight.label',
  dailyReminder: 'you.notifications.daily-reminder.label',
}
const TRIGGER_ASIDE_KEY: Record<SettingsTriggerPrefKey, TranslationKey> = {
  moonPhase: 'you.notifications.moon-phase.aside',
  moonSign: 'you.notifications.moon-sign.aside',
  newInsight: 'you.notifications.new-insight.aside',
  dailyReminder: 'you.notifications.daily-reminder.aside',
}
const TRIGGER_ASIDE_LAYER_OFF_KEY: Partial<Record<SettingsTriggerPrefKey, TranslationKey>> = {
  newInsight: 'you.notifications.new-insight.layerOff.aside',
}
const TRIGGER_SUB_KEY: Record<SettingsTriggerPrefKey, TranslationKey> = {
  moonPhase: 'you.notifications.moon-phase.sub',
  moonSign: 'you.notifications.moon-sign.sub',
  newInsight: 'you.notifications.new-insight.sub',
  dailyReminder: 'you.notifications.daily-reminder.sub',
}
const TRIGGER_SUB_LAYER_OFF_KEY: Partial<Record<SettingsTriggerPrefKey, TranslationKey>> = {
  newInsight: 'you.notifications.new-insight.layerOff.sub',
}

export const resolveTriggerSubKey = (
  id: SettingsTriggerPrefKey,
  astrologyEnabled: boolean,
): TranslationKey => TRIGGER_SUB_LAYER_OFF_KEY[id] && !astrologyEnabled
  ? TRIGGER_SUB_LAYER_OFF_KEY[id]
  : TRIGGER_SUB_KEY[id]

export type TriggerDetailCopy = {
  labelKey: TranslationKey
  asideKey: TranslationKey
  subKey: TranslationKey
  gatedByLayer: boolean
  toggleDisabled: boolean
}

export const resolveTriggerDetailCopy = (
  id: SettingsTriggerPrefKey,
  astrologyEnabled: boolean,
  masterOn: boolean,
): TriggerDetailCopy => {
  const gatedByLayer = id === 'moonSign' && !astrologyEnabled
  const layerOffAsideKey = TRIGGER_ASIDE_LAYER_OFF_KEY[id]
  const asideKey =
    !astrologyEnabled && layerOffAsideKey ? layerOffAsideKey : TRIGGER_ASIDE_KEY[id]
  const subKey = gatedByLayer
    ? 'you.notifications.moon-sign.hint.off'
    : resolveTriggerSubKey(id, astrologyEnabled)

  return {
    labelKey: TRIGGER_LABEL_KEY[id],
    asideKey,
    subKey,
    gatedByLayer,
    toggleDisabled: !masterOn || gatedByLayer,
  }
}

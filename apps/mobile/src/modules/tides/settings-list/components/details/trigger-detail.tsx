import { Pressable, Text, View } from 'react-native'
import { formatReminderHour } from '../../../../notifications'
import { astrologyOn } from '../../../lib/astrology-on'
import { AmbientSwitch } from '../../../../../common/widgets'
import { DetailShell, DetailTitle } from '../detail-shell'
import { detailStylesFor } from './detail.styles'
import { stylesFor } from './trigger-detail.styles'
import { resolveTriggerDetailCopy } from './trigger-detail.lib'
import type { SettingsDetailContext } from './settings-detail.types'
import type { SettingsTriggerPrefKey } from '../../tree/settings-sections.types'
import { useTheme } from '@tides/ui/theme'
import { usePlatformFeature } from '@tides/ui/hooks/use-platform-feature'

type TriggerDetailProps = {
  ctx: SettingsDetailContext
  id: SettingsTriggerPrefKey
  onOpenHour: () => void
}

export const TriggerDetail = ({ ctx, id, onOpenHour }: TriggerDetailProps) => {
  const { scheme } = useTheme()
  const detailStyles = detailStylesFor(scheme)
  const styles = stylesFor(scheme)
  const { t, user, language, notify, toggles, rowSaveState, onBack } = ctx
  const astrologyCarried = usePlatformFeature('astrology')
  const astrologyEnabled = astrologyOn(user, astrologyCarried)
  const masterOn = notify.prefs.master
  const { labelKey, asideKey, subKey, toggleDisabled } = resolveTriggerDetailCopy(
    id,
    astrologyEnabled,
    masterOn,
  )

  return (
    <DetailShell
      crumb={t('you.notifications.header')}
      onBack={onBack}
      backLabel={t('you.settings.action.back')}
    >
      <DetailTitle aside={t(asideKey)}>{t(labelKey)}</DetailTitle>
      <View style={detailStyles.toggleRowWithProse}>
        <Text style={detailStyles.toggleProse} maxFontSizeMultiplier={1.6}>
          {t(subKey)}
        </Text>
        <AmbientSwitch
          on={notify.prefs[id]}
          disabled={toggleDisabled}
          saving={rowSaveState.isSaving(id)}
          onChange={(next) => {
            rowSaveState.pulse(id)
            toggles.handleToggleChange(id, next)
          }}
          accessibilityLabel={t(labelKey)}
          onLabel={t('you.notifications.toggle.on')}
          offLabel={t('you.notifications.toggle.off')}
        />
      </View>
      {id === 'dailyReminder' && notify.prefs.dailyReminder ? (
        <View style={detailStyles.actionBlock}>
          <Pressable onPress={onOpenHour} accessibilityRole="button" style={styles.hourRow}>
            <Text style={styles.hourLabel} maxFontSizeMultiplier={1.3}>
              {t('you.notifications.hour.label')}
            </Text>
            <Text style={styles.hourValue} maxFontSizeMultiplier={1.3}>
              {formatReminderHour(notify.prefs.dailyReminderHour, language)}
            </Text>
          </Pressable>
        </View>
      ) : null}
    </DetailShell>
  )
}

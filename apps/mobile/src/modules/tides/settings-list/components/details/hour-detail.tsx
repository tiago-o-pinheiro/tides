import { View } from 'react-native'
import { Stepper } from '@tides/ui'
import { formatReminderHour } from '../../../../notifications'
import { useSettingsReminderHour } from '../../../settings-wheel/hooks/use-settings-reminder-hour'
import { DetailShell, DetailTitle } from '../detail-shell'
import { styles } from './hour-detail.styles'
import type { SettingsDetailContext } from './settings-detail.types'

export const HourDetail = ({ ctx }: { ctx: SettingsDetailContext }) => {
  const { t, notify, language, onBack } = ctx
  const { handleHourChange } = useSettingsReminderHour({ notifications: notify, t })

  return (
    <DetailShell
      crumb={t('you.notifications.header')}
      onBack={onBack}
      backLabel={t('you.settings.action.back')}
    >
      <DetailTitle aside={t('you.notifications.hour.aside')}>
        {t('you.notifications.hour.label')}
      </DetailTitle>
      <View style={styles.stepperWrap}>
        <Stepper
          value={notify.prefs.dailyReminderHour}
          min={0}
          max={23}
          onChange={handleHourChange}
          formatValue={(hour) => formatReminderHour(hour, language)}
          accessibilityLabel={t('you.notifications.hour.label')}
        />
      </View>
    </DetailShell>
  )
}

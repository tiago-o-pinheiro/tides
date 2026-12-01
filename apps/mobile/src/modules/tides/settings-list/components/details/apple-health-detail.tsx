import { View } from 'react-native'
import { AmbientSwitch } from '../../../../../common/widgets'
import { useAppleHealthToggle } from '../../hooks/use-apple-health-toggle'
import { DetailShell, DetailTitle } from '../detail-shell'
import { detailStylesFor } from './detail.styles'
import type { SettingsDetailContext } from './settings-detail.types'
import { useTheme } from '@tides/ui/theme'

const ROW_ID = 'apple-health'

type AppleHealthDetailProps = {
  ctx: SettingsDetailContext
}

export const AppleHealthDetail = ({ ctx }: AppleHealthDetailProps) => {
  const { scheme } = useTheme()
  const detailStyles = detailStylesFor(scheme)
  const { t, haze, rowSaveState, onBack } = ctx
  const { status, handleChange } = useAppleHealthToggle({ haze, t })
  const refused = status === 'denied'

  return (
    <DetailShell
      crumb={t('you.data.header')}
      onBack={onBack}
      backLabel={t('you.settings.action.back')}
    >
      <DetailTitle aside={refused ? t('you.data.health.denied') : t('you.data.health.aside')}>
        {t('you.data.health.label')}
      </DetailTitle>
      <View style={detailStyles.toggleRow}>
        <AmbientSwitch
          on={status === 'on'}
          saving={rowSaveState.isSaving(ROW_ID)}
          onChange={(next) => rowSaveState.track(ROW_ID, () => handleChange(next))}
          accessibilityLabel={t('you.data.health.label')}
          onLabel={t('you.notifications.toggle.on')}
          offLabel={t('you.notifications.toggle.off')}
          stateNote={refused ? t('you.data.health.denied.row') : undefined}
        />
      </View>
    </DetailShell>
  )
}

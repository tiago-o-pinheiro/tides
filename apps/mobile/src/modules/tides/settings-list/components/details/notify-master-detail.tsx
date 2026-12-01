import { Linking, Text, View } from 'react-native'
import { QuietAction } from '@tides/ui'
import { AmbientSwitch } from '../../../../../common/widgets'
import { deriveNotifyToggleState } from '../../../../notifications'
import { useNotifyPermissionAsk } from '../../../settings-wheel/hooks/use-notify-permission-ask'
import { DetailShell, DetailTitle } from '../detail-shell'
import { detailStylesFor } from './detail.styles'
import type { SettingsDetailContext } from './settings-detail.types'
import { useTheme } from '@tides/ui/theme'

export const NotifyMasterDetail = ({ ctx }: { ctx: SettingsDetailContext }) => {
  const { scheme } = useTheme()
  const detailStyles = detailStylesFor(scheme)
  const { t, notify, toggles, rowSaveState, onBack } = ctx
  const state = deriveNotifyToggleState(notify.prefs.master, notify.permission, notify.loaded)
  const { askPending, ask } = useNotifyPermissionAsk({
    requestPermission: notify.requestPermission,
  })

  const aside =
    state.stateNote === 'you.notifications.state.pending'
      ? t('you.notifications.master.aside.pending')
      : state.stateNote === 'you.notifications.state.blocked'
        ? t('you.notifications.master.aside.disabled')
        : t('you.notifications.master.aside')

  return (
    <DetailShell
      crumb={t('you.notifications.header')}
      onBack={onBack}
      backLabel={t('you.settings.action.back')}
    >
      <DetailTitle aside={aside}>{t('you.notifications.master.label')}</DetailTitle>
      <View style={detailStyles.toggleRowWithProse}>
        <Text style={detailStyles.toggleProse} maxFontSizeMultiplier={1.6}>
          {t('you.notifications.master.prompt')}
        </Text>
        <AmbientSwitch
          on={notify.prefs.master}
          blocked={state.blocked}
          saving={rowSaveState.isSaving('master')}
          onChange={(next) => {
            rowSaveState.pulse('master')
            toggles.handleToggleChange('master', next)
          }}
          accessibilityLabel={t('you.notifications.master.label')}
          onLabel={t('you.notifications.toggle.on')}
          offLabel={t('you.notifications.toggle.off')}
          stateNote={state.stateNote ? t(state.stateNote) : undefined}
        />
      </View>
      {state.stateNote === 'you.notifications.state.pending' ? (
        <View style={detailStyles.ghostBlock}>
          <QuietAction
            tone="sage"
            label={t('you.notifications.master.aside.allow')}
            accessibilityHint={t('you.notifications.master.aside.allow-hint')}
            disabled={askPending}
            onPress={ask}
          />
        </View>
      ) : null}
      {state.stateNote === 'you.notifications.state.blocked' ? (
        <View style={detailStyles.ghostBlock}>
          <QuietAction
            tone="sage"
            label={t('you.notifications.master.aside.open-settings')}
            accessibilityHint={t('you.notifications.master.aside.open-settings-hint')}
            onPress={() => {
              void Linking.openSettings()
            }}
          />
        </View>
      ) : null}
    </DetailShell>
  )
}

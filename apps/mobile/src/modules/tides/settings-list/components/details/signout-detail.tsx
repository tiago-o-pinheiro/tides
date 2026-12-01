import { View } from 'react-native'
import { Button, QuietAction } from '@tides/ui'
import { performSignOut } from '../../../../../core/services/auth'
import { DetailShell, DetailTitle } from '../detail-shell'
import { detailStylesFor } from './detail.styles'
import type { SettingsDetailContext } from './settings-detail.types'
import { useTheme } from '@tides/ui/theme'

export const SignoutDetail = ({ ctx }: { ctx: SettingsDetailContext }) => {
  const { scheme } = useTheme()
  const detailStyles = detailStylesFor(scheme)
  const { t, dismissSurface, onBack } = ctx

  return (
    <DetailShell
      crumb={t('you.sign-out')}
      onBack={onBack}
      backLabel={t('you.settings.action.back')}
    >
      <DetailTitle aside={t('you.sign-out.prompt')}>{t('you.sign-out')}</DetailTitle>
      <View style={detailStyles.actionBlock}>
        <Button
          variant="secondary"
          label={t('you.sign-out.confirm.arm')}
          onPress={() => {
            dismissSurface()
            void performSignOut()
          }}
        />
      </View>
      <View style={detailStyles.ghostBlock}>
        <QuietAction
          tone="tertiary"
          label={t('you.settings.action.never-mind')}
          onPress={onBack}
        />
      </View>
    </DetailShell>
  )
}

import { Text } from 'react-native'
import { BigValue } from '../detail-big-value'
import { DetailShell } from '../detail-shell'
import { detailStylesFor } from './detail.styles'
import type { SettingsDetailContext } from './settings-detail.types'
import { useTheme } from '@tides/ui/theme'

export const EmailDetail = ({ ctx }: { ctx: SettingsDetailContext }) => {
  const { scheme } = useTheme()
  const detailStyles = detailStylesFor(scheme)
  const { t, user, onBack } = ctx

  return (
    <DetailShell
      crumb={t('you.account.header')}
      onBack={onBack}
      backLabel={t('you.settings.action.back')}
    >
      <BigValue eyebrow={t('you.account.email.label')} value={user?.email ?? ''} />
      <Text style={detailStyles.proseBlock} maxFontSizeMultiplier={1.6}>
        {t('you.account.email.aside')}
      </Text>
    </DetailShell>
  )
}

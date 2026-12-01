import { Linking, Text, View } from 'react-native'
import { resolveSupportRegion } from '../../lib'
import { DetailShell, DetailTitle } from '../detail-shell'
import { detailStylesFor } from './detail.styles'
import type { SettingsDetailContext } from './settings-detail.types'
import { useTheme } from '@tides/ui/theme'
import { Button } from '@tides/ui'

export const ResourcesDetail = ({ ctx }: { ctx: SettingsDetailContext }) => {
  const { scheme } = useTheme()
  const detailStyles = detailStylesFor(scheme)
  const { t, onBack, detailIsRoot } = ctx

  return (
    <DetailShell
      crumb={t('you.support.header')}
      onBack={onBack}
      backLabel={t(detailIsRoot ? 'you.settings.action.close' : 'you.settings.action.back')}
    >
      <DetailTitle centered aside={t('you.support.resources.aside')}>
        {t('you.support.resources.label')}
      </DetailTitle>
      <View style={detailStyles.centeredBlock}>
        <Button
          label={t('you.support.resources.find-line')}
          onPress={() => {
            void Linking.openURL(resolveSupportRegion())
          }}
        />
        <Text
          style={[detailStyles.microCentered, detailStyles.microCenteredTop]}
          maxFontSizeMultiplier={1.6}
        >
          {t('you.support.resources.emergency')}
        </Text>
        <Text
          style={[detailStyles.microCentered, detailStyles.microCenteredTight]}
          maxFontSizeMultiplier={1.6}
        >
          {t('you.support.resources.disclaimer')}
        </Text>
      </View>
    </DetailShell>
  )
}

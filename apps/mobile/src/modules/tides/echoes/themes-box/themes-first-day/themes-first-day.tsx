import { Text, View } from 'react-native'
import { sizes, typography } from '@tides/styleguide'
import { BoxHeader, Plate } from '@tides/ui'
import { useTheme } from '@tides/ui/theme'
import { useCappedLineHeight } from '../../../../../common/hooks/use-capped-line-height'
import { useTranslate } from '../../../../language'
import { stylesFor } from './styles'

export const ThemesFirstDay = () => {
  const { scheme } = useTheme()
  const styles = stylesFor(scheme)
  const t = useTranslate()
  const lineHeight = useCappedLineHeight(typography.body.lineHeight, sizes.fontScaleCeiling.body)

  return (
    <Plate>
      <View style={styles.body}>
        <BoxHeader title={t('echoes.talked.title')} />
        <Text style={[styles.hint, { lineHeight }]} maxFontSizeMultiplier={sizes.fontScaleCeiling.body}>
          {t('echoes.talked.first-hint')}
        </Text>
      </View>
    </Plate>
  )
}

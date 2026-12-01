import { Text } from 'react-native'
import { sizes, typography } from '@tides/styleguide'
import { useTheme } from '@tides/ui/theme'
import { useCappedLineHeight } from '../../../../../common/hooks/use-capped-line-height'
import { useTranslate } from '../../../../language'
import { stylesFor } from './styles'

export const NoticedSub = () => {
  const { scheme } = useTheme()
  const styles = stylesFor(scheme)
  const t = useTranslate()
  const lineHeight = useCappedLineHeight(typography.body.lineHeight, sizes.fontScaleCeiling.body)

  return (
    <Text style={[styles.sub, { lineHeight }]} maxFontSizeMultiplier={sizes.fontScaleCeiling.body}>
      {t('echoes.noticed.sub')}
    </Text>
  )
}

import { View } from 'react-native'
import { sizes } from '@tides/styleguide'
import { useTheme } from '../../hooks/use-theme'
import { ChromeGlyph } from '../chrome-glyph'
import { stylesFor } from './styles'

export const OpenMark = () => {
  const { colors, scheme } = useTheme()
  const styles = stylesFor(scheme)
  return (
    <View
      style={styles.circle}
      accessibilityElementsHidden
      importantForAccessibility="no-hide-descendants"
      pointerEvents="none"
    >
      <ChromeGlyph name="open" size={sizes.openMark.glyph} color={colors.text.secondary} />
    </View>
  )
}

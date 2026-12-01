import { View } from 'react-native'
import { sizes } from '@tides/styleguide'
import { ChromeGlyph } from '@tides/ui'
import { useTheme } from '@tides/ui/theme'
import { stylesFor } from './styles'

type CapsuleGlyphProps = {
  name: 'write' | 'place'
}

export const CapsuleGlyph = ({ name }: CapsuleGlyphProps) => {
  const { colors, scheme } = useTheme()
  const styles = stylesFor(scheme)

  return (
    <View
      style={name === 'write' ? styles.after : styles.before}
      importantForAccessibility="no-hide-descendants"
      accessibilityElementsHidden
    >
      <ChromeGlyph name={name} size={sizes.composer.capsule.glyph} color={colors.text.tertiaryOnSurface} />
    </View>
  )
}

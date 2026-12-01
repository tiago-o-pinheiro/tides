import { Text, View } from 'react-native'
import { sizes, typography } from '@tides/styleguide'
import { useTheme } from '../../hooks/use-theme'
import { ChromeGlyph, type ChromeGlyphName } from '../chrome-glyph'
import { stylesFor } from './styles'

type ExplainRowProps = {
  glyph: ChromeGlyphName
  title: string
  line: string
}

export const ExplainRow = ({ glyph, title, line }: ExplainRowProps) => {
  const { colors, scheme } = useTheme()
  const styles = stylesFor(scheme)
  return (
    <View accessible accessibilityLabel={`${title}, ${line}`} style={styles.root}>
      <View style={styles.box} importantForAccessibility="no-hide-descendants">
        <ChromeGlyph name={glyph} size={sizes.explainRow.glyph} color={colors.text.secondary} />
      </View>
      <View style={styles.copy} importantForAccessibility="no-hide-descendants">
        <Text
          style={[typography.title4, { color: colors.text.primary }]}
          maxFontSizeMultiplier={sizes.fontScaleCeiling.title}
        >
          {title}
        </Text>
        <Text
          style={[typography.body, { color: colors.text.secondary }]}
          maxFontSizeMultiplier={sizes.fontScaleCeiling.body}
        >
          {line}
        </Text>
      </View>
    </View>
  )
}

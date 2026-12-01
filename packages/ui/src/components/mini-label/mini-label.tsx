import { Text, View } from 'react-native'
import { sizes, typography } from '@tides/styleguide'
import { useTheme } from '../../hooks/use-theme'
import { ChromeGlyph } from '../chrome-glyph'
import type { LabelKind } from '../label-chip'
import { styles } from './styles'

type MiniLabelProps = {
  kind: LabelKind
  label: string
}

export const MiniLabel = ({ kind, label }: MiniLabelProps) => {
  const { colors } = useTheme()
  return (
    <View style={styles.root}>
      <ChromeGlyph name={kind} size={sizes.miniLabel.glyph} color={colors.text.secondary} />
      <Text
        numberOfLines={1}
        ellipsizeMode="tail"
        maxFontSizeMultiplier={sizes.fontScaleCeiling.body}
        style={[typography.label, styles.text, { color: colors.text.secondary }]}
      >
        {label}
      </Text>
    </View>
  )
}

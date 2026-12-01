import { View } from 'react-native'
import { sizes } from '@tides/styleguide'
import { useControlScale } from '../../hooks/use-control-scale'
import { useTheme } from '../../hooks/use-theme'
import { ChromeGlyph } from '../chrome-glyph'
import { styles } from './styles'

type RowChevronProps = {
  tone?: 'default' | 'destructive'
}

export const RowChevron = ({ tone = 'default' }: RowChevronProps) => {
  const { colors } = useTheme()
  const controlScale = useControlScale()
  const color = tone === 'destructive' ? colors.destructive.inkMuted : colors.text.tertiary

  return (
    <View style={styles.root} accessibilityElementsHidden importantForAccessibility="no">
      <ChromeGlyph name="chevron" size={Math.round(sizes.rowChevron * controlScale)} color={color} />
    </View>
  )
}

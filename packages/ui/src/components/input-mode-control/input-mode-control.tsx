import { View, useWindowDimensions } from 'react-native'
import * as Haptics from 'expo-haptics'
import { sizes } from '@tides/styleguide'
import { useTheme } from '../../hooks/use-theme'
import { ModeSegment } from './mode-segment'
import { stylesFor } from './styles'

export type InputMode = 'write' | 'speak'

type InputModeControlProps = {
  value: InputMode
  onChange: (next: InputMode) => void
  labels: { write: string; speak: string }
  accessibilityLabel: string
}

export const InputModeControl = ({ value, onChange, labels, accessibilityLabel }: InputModeControlProps) => {
  const { scheme } = useTheme()
  const styles = stylesFor(scheme)
  const { fontScale } = useWindowDimensions()
  const showGlyph = fontScale <= sizes.voice.modeGlyphFontScaleCeiling

  const choose = (next: InputMode) => {
    if (next === value) return
    void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light)
    onChange(next)
  }

  return (
    <View style={styles.container} accessibilityRole="radiogroup" accessibilityLabel={accessibilityLabel}>
      <ModeSegment
        label={labels.write}
        glyph="write"
        selected={value === 'write'}
        showGlyph={showGlyph}
        onPress={() => choose('write')}
      />
      <ModeSegment
        label={labels.speak}
        glyph="mic"
        selected={value === 'speak'}
        showGlyph={showGlyph}
        onPress={() => choose('speak')}
      />
    </View>
  )
}

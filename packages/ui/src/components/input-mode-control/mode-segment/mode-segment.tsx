import { Pressable } from 'react-native'
import Animated from 'react-native-reanimated'
import { sizes } from '@tides/styleguide'
import { useTheme } from '../../../hooks/use-theme'
import { ChromeGlyph } from '../../chrome-glyph'
import { useModeSegmentMotion } from './hooks/use-mode-segment-motion'
import { SEGMENT_HIT_SLOP, styles } from './styles'

type ModeSegmentProps = {
  label: string
  glyph: 'write' | 'mic'
  selected: boolean
  showGlyph: boolean
  onPress: () => void
}

const LABEL_CEILING = sizes.voice.fontScaleCeiling

export const ModeSegment = ({ label, glyph, selected, showGlyph, onPress }: ModeSegmentProps) => {
  const { colors } = useTheme()
  const { fillStyle, inkStyle, handlePressIn, handlePressOut } = useModeSegmentMotion(selected)

  return (
    <Pressable
      onPress={onPress}
      onPressIn={handlePressIn}
      onPressOut={handlePressOut}
      hitSlop={SEGMENT_HIT_SLOP}
      accessibilityRole="radio"
      accessibilityLabel={label}
      accessibilityState={{ checked: selected }}
    >
      <Animated.View style={[styles.segment, fillStyle]}>
        {showGlyph ? (
          <ChromeGlyph
            name={glyph}
            size={sizes.voice.modeGlyph}
            color={selected ? colors.text.primary : colors.text.secondary}
          />
        ) : null}
        <Animated.Text style={[styles.label, inkStyle]} maxFontSizeMultiplier={LABEL_CEILING} numberOfLines={1}>
          {label}
        </Animated.Text>
      </Animated.View>
    </Pressable>
  )
}

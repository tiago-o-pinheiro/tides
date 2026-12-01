import { Pressable, Text } from 'react-native'
import Animated from 'react-native-reanimated'
import { HELD_PLACE_FONT_SCALE_CEILING, sizes } from '@tides/styleguide'
import { useSharePillPress } from './hooks/use-share-pill-press'
import { ShareGlyph } from './share-glyph'
import { sharePillMotion } from './share-pill-motion'
import { stylesFor } from './styles'
import { useTheme } from '@tides/ui/theme'

type SharePillProps = {
  label: string
  accessibilityLabel: string
  accessibilityHint: string
  busy: boolean
  disabled: boolean
  reduceMotion: boolean
  onPress: () => void
}

const BUSY_STATE = { disabled: true, busy: true } as const

export const SharePill = ({
  label,
  accessibilityLabel,
  accessibilityHint,
  busy,
  disabled,
  reduceMotion,
  onPress,
}: SharePillProps) => {
  const { colors, scheme } = useTheme()
  const styles = stylesFor(scheme)
  const { engaged, animatedStyle, handlePressIn, handlePressOut } = useSharePillPress({
    held: busy,
    reduceMotion,
  })
  const ink = engaged ? colors.text.primary : colors.text.secondary

  return (
    <Animated.View {...(reduceMotion ? {} : sharePillMotion())}>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={accessibilityLabel}
        accessibilityHint={accessibilityHint}
        accessibilityState={busy ? BUSY_STATE : { disabled }}
        disabled={disabled || busy}
        onPress={onPress}
        onPressIn={handlePressIn}
        onPressOut={handlePressOut}
        style={disabled ? styles.disabled : null}
      >
        <Animated.View style={[styles.pill, animatedStyle]}>
          <ShareGlyph size={sizes.glyph.action} color={ink} />
          <Text
            style={[styles.label, { color: ink }]}
            numberOfLines={1}
            maxFontSizeMultiplier={HELD_PLACE_FONT_SCALE_CEILING}
          >
            {label}
          </Text>
        </Animated.View>
      </Pressable>
    </Animated.View>
  )
}

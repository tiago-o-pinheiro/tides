import { Pressable } from 'react-native'
import Animated from 'react-native-reanimated'
import { useChromeFill, type ChromeFillVariant } from '../../hooks/use-chrome-fill'
import { useTheme } from '../../theme'
import { type ChromeGlyphName } from '../chrome-glyph'
import { FadingGlyph } from '../fading-glyph'
import { useIconPress } from './hooks/use-icon-press'
import { stylesFor } from './styles'

type IconButtonProps = {
  glyph: ChromeGlyphName
  onPress: () => void
  accessibilityLabel: string
  onImage?: boolean
  floating?: boolean
  disabled?: boolean
}

const variantOf = (onImage: boolean, floating: boolean): ChromeFillVariant => {
  if (onImage) return 'onImage'
  return floating ? 'floating' : 'plain'
}

export const IconButton = ({
  glyph,
  onPress,
  accessibilityLabel,
  onImage = false,
  floating = false,
  disabled = false,
}: IconButtonProps) => {
  const { scheme } = useTheme()
  const styles = stylesFor(scheme)
  const { animatedStyle, handlePressIn, handlePressOut, handlePress } = useIconPress(onPress)
  const variant = variantOf(onImage, floating)
  const { fillStyle, restInkStyle, imageInkStyle } = useChromeFill(variant)

  return (
    <Animated.View
      style={[styles.circle, variant === 'floating' ? styles.lifted : null, fillStyle, animatedStyle]}
    >
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={accessibilityLabel}
        accessibilityState={{ disabled }}
        disabled={disabled}
        onPressIn={handlePressIn}
        onPressOut={handlePressOut}
        onPress={handlePress}
        style={styles.hit}
      >
        <FadingGlyph name={glyph} restStyle={restInkStyle} imageStyle={imageInkStyle} />
      </Pressable>
    </Animated.View>
  )
}

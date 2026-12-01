import { Pressable, View } from 'react-native'
import Animated from 'react-native-reanimated'
import { sizes } from '@tides/styleguide'
import { useChromeFill } from '../../hooks/use-chrome-fill'
import { useTheme } from '../../theme'
import { FadingGlyph } from '../fading-glyph'
import { useIconPress } from '../icon-button/hooks/use-icon-press'
import { stylesFor } from './styles'

type BackPillProps = {
  label: string
  onPress: () => void
  onImage?: boolean
  accessibilityHint?: string
}

export const BackPill = ({ label, onPress, onImage = false, accessibilityHint }: BackPillProps) => {
  const { scheme } = useTheme()
  const styles = stylesFor(scheme)
  const { animatedStyle, handlePressIn, handlePressOut, handlePress } = useIconPress(onPress)
  const { fillStyle, inkStyle, restInkStyle, imageInkStyle } = useChromeFill(onImage ? 'onImage' : 'floating')
  const hint = accessibilityHint === undefined ? {} : { accessibilityHint }

  return (
    <Animated.View style={[styles.pill, onImage ? null : styles.lifted, fillStyle, animatedStyle]}>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={label}
        {...hint}
        onPressIn={handlePressIn}
        onPressOut={handlePressOut}
        onPress={handlePress}
        style={styles.hit}
      >
        <View style={styles.glyphSlot}>
          <FadingGlyph name="back" restStyle={restInkStyle} imageStyle={imageInkStyle} />
        </View>
        <Animated.Text
          style={[styles.label, inkStyle]}
          numberOfLines={1}
          ellipsizeMode="tail"
          maxFontSizeMultiplier={sizes.fontScaleCeiling.fixed}
        >
          {label}
        </Animated.Text>
      </Pressable>
    </Animated.View>
  )
}

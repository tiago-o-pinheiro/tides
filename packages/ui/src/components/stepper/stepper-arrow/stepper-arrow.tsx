import { Pressable } from 'react-native'
import Animated from 'react-native-reanimated'
import { useArrowPress } from './hooks/use-arrow-press'
import { arrowHitSlop, styles } from './styles'

type StepperArrowProps = {
  glyph: string
  onHoldStart: () => void
  onHoldEnd: () => void
}

export const StepperArrow = ({ glyph, onHoldStart, onHoldEnd }: StepperArrowProps) => {
  const { containerStyle, glyphStyle, handlePressIn, handlePressOut } = useArrowPress()

  return (
    <Pressable
      accessibilityElementsHidden
      importantForAccessibility="no-hide-descendants"
      hitSlop={arrowHitSlop}
      onPressIn={() => {
        handlePressIn()
        onHoldStart()
      }}
      onPressOut={() => {
        handlePressOut()
        onHoldEnd()
      }}
      style={styles.pressable}
    >
      <Animated.View style={[styles.arrow, containerStyle]}>
        <Animated.Text style={[styles.arrowGlyph, glyphStyle]} maxFontSizeMultiplier={1.3}>
          {glyph}
        </Animated.Text>
      </Animated.View>
    </Pressable>
  )
}

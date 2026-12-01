import { Platform, View } from 'react-native'
import Animated, { FadeOut, Keyframe, ReduceMotion } from 'react-native-reanimated'
import { duration, easing, revealTranslateY } from '@tides/styleguide'
import { stylesFor } from './styles'
import { useTheme } from '@tides/ui/theme'

type DialSettledLineProps = {
  text: string
  delayMs: number
  durationMs: number
  hiddenFromAssistiveTech?: boolean
}

export const DialSettledLine = ({
  text,
  delayMs,
  durationMs,
  hiddenFromAssistiveTech = false,
}: DialSettledLineProps) => {
  const { scheme } = useTheme()
  const styles = stylesFor(scheme)
  const entering = new Keyframe({
    0: { opacity: 0, transform: [{ translateY: revealTranslateY }] },
    100: { opacity: 1, transform: [{ translateY: 0 }], easing: easing.gentle },
  })
    .duration(durationMs)
    .delay(delayMs)
    .reduceMotion(ReduceMotion.Never)

  return (
    <View
      style={styles.slot}
      accessibilityElementsHidden={hiddenFromAssistiveTech}
      importantForAccessibility={hiddenFromAssistiveTech ? 'no-hide-descendants' : 'auto'}
    >
      <Animated.Text
        entering={entering}
        exiting={FadeOut.duration(duration.normal).easing(easing.exit)}
        style={styles.text}
        maxFontSizeMultiplier={1.4}
        accessibilityLiveRegion={Platform.OS === 'android' ? 'polite' : undefined}
      >
        {text}
      </Animated.Text>
    </View>
  )
}

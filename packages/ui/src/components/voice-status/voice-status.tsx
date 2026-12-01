import { Text } from 'react-native'
import Animated, { FadeIn } from 'react-native-reanimated'
import { duration, easing, sizes } from '@tides/styleguide'
import { useReduceMotion } from '../../hooks/use-reduce-motion'
import { useTheme } from '../../hooks/use-theme'
import { stylesFor } from './styles'

type VoiceStatusProps = {
  status: string
  sub?: string | undefined
}

const STATUS_LINES = 2
const SUB_LINES = 3

export const VoiceStatus = ({ status, sub }: VoiceStatusProps) => {
  const { scheme } = useTheme()
  const styles = stylesFor(scheme)
  const reduceMotion = useReduceMotion()
  const motion = reduceMotion ? {} : { entering: FadeIn.duration(duration.normal).easing(easing.gentle) }

  return (
    <Animated.View
      key={status}
      {...motion}
      style={styles.container}
      accessible
      accessibilityLiveRegion="polite"
      accessibilityLabel={sub ? `${status}. ${sub}` : status}
    >
      <Text
        style={styles.status}
        numberOfLines={STATUS_LINES}
        maxFontSizeMultiplier={sizes.voice.fontScaleCeiling}
        accessibilityRole="text"
      >
        {status}
      </Text>
      {sub ? (
        <Text style={styles.sub} numberOfLines={SUB_LINES} maxFontSizeMultiplier={sizes.voice.fontScaleCeiling}>
          {sub}
        </Text>
      ) : null}
    </Animated.View>
  )
}

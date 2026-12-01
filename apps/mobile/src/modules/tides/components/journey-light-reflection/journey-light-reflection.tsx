import { Text } from 'react-native'
import Animated from 'react-native-reanimated'
import { duration, easing, sizes } from '@tides/styleguide'
import { riseEntering } from '../../../../common/lib/rise-entering'
import { useReduceMotion } from '../../../../common/hooks/use-reduce-motion'
import { useTranslate } from '../../../language'
import { weekdayLongKey } from '../../hooks/journey-date'
import { useLightReflection } from './hooks/use-light-reflection'
import { stylesFor } from './journey-light-reflection.styles'
import { useTheme } from '@tides/ui/theme'
import { isSuperlativeRecapKey } from './lib/select-light-reflection'

export const JourneyLightReflection = () => {
  const { scheme } = useTheme()
  const styles = stylesFor(scheme)
  const t = useTranslate()
  const reduceMotion = useReduceMotion()
  const reflection = useLightReflection()

  if (reflection === null || reflection.category !== 'recap') return null
  if (isSuperlativeRecapKey(reflection.key)) return null

  const sentence =
    reflection.weekdayIndex !== undefined
      ? t(reflection.key, {
          weekday: t(weekdayLongKey(reflection.weekdayIndex)),
        })
      : t(reflection.key)

  const entering = riseEntering({ ms: duration.gentle, ease: easing.gentle, reduceMotion })

  return (
    <Animated.View entering={entering} style={styles.wrap}>
      <Text style={styles.line} maxFontSizeMultiplier={sizes.fontScaleCeiling.title}>
        {sentence}
      </Text>
    </Animated.View>
  )
}

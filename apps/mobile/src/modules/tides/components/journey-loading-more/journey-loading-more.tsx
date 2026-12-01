import { StyleSheet, Text } from 'react-native'
import Animated, { FadeIn } from 'react-native-reanimated'
import { delay, duration, spacing, typography } from '@tides/styleguide'
import { useReduceMotion } from '../../../../common/hooks/use-reduce-motion'
import { useTranslate } from '../../../language'
import { exitKeyframe } from '../../lib/exit-keyframe'
import { byScheme, useTheme } from '@tides/ui/theme'

export const JourneyLoadingMore = () => {
  const { scheme } = useTheme()
  const styles = stylesFor(scheme)
  const t = useTranslate()
  const reduceMotion = useReduceMotion()

  const entering = reduceMotion
    ? FadeIn.duration(duration.normal)
    : FadeIn.duration(duration.gentle).delay(delay.settle)

  return (
    <Animated.View
      entering={entering}
      {...(reduceMotion ? {} : { exiting: exitKeyframe })}
      style={styles.wrap}
    >
      <Text style={styles.line}>{t('journey.loading')}</Text>
    </Animated.View>
  )
}

const stylesFor = byScheme((colors) => StyleSheet.create({
  wrap: {
    paddingTop: spacing[8],
    paddingBottom: spacing[6],
    alignItems: 'center',
  },
  line: {
    ...typography.voiceSmall,
    color: colors.text.tertiary,
    opacity: 0.7,
    textAlign: 'center',
  },
}))

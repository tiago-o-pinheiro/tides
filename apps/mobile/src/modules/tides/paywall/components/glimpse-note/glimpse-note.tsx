import { StyleSheet, Text, View } from 'react-native'
import Animated, { FadeIn, LinearTransition } from 'react-native-reanimated'
import { duration, easing, revealTranslateY, spacing, typography } from '@tides/styleguide'
import { QuietAction } from '@tides/ui'
import { useReduceMotion } from '../../../../../common/hooks/use-reduce-motion'
import { useTranslate } from '../../../../language'
import { byScheme, useTheme } from '@tides/ui/theme'

const layoutTransition = LinearTransition.duration(duration.expand).easing(easing.glide)

type GlimpseNoteProps = {
  onSeePaywall: () => void
}

export const GlimpseNote = ({ onSeePaywall }: GlimpseNoteProps) => {
  const { scheme } = useTheme()
  const styles = stylesFor(scheme)
  const t = useTranslate()
  const reduceMotion = useReduceMotion()

  const entering = reduceMotion
    ? FadeIn.duration(duration.normal)
    : FadeIn.duration(duration.breeze)
        .easing(easing.gentle)
        .withInitialValues({ transform: [{ translateY: revealTranslateY }] })

  return (
    <Animated.View
      entering={entering}
      {...(reduceMotion ? {} : { layout: layoutTransition })}
      style={styles.root}
    >
      <Text style={styles.note} maxFontSizeMultiplier={1.6}>
        {t('paywall.glimpse.note')}
      </Text>
      <View style={styles.action}>
        <QuietAction
          tone="sage"
          label={t('paywall.glimpse.cta')}
          onPress={onSeePaywall}
          accessibilityLabel={t('paywall.glimpse.cta')}
          accessibilityHint={t('paywall.glimpse.note')}
        />
      </View>
    </Animated.View>
  )
}

const stylesFor = byScheme((colors) => StyleSheet.create({
  root: {
    marginTop: spacing[11],
  },
  note: {
    ...typography.voiceSmall,
    color: colors.text.secondary,
  },
  action: {
    marginTop: spacing[5],
  },
}))

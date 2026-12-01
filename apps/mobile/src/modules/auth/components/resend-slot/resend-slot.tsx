import { useEffect } from 'react'
import { StyleSheet, Text, View } from 'react-native'
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withTiming,
} from 'react-native-reanimated'
import { duration, easing, sizes, typography } from '@tides/styleguide'
import { QuietAction } from '@tides/ui'
import { useOnbTheme, type OnbMode } from '../../../onboarding/components'

type ResendSlotProps = {
  mode: OnbMode
  canResend: boolean
  onResend: () => void
  resendLabel: string
  sentLabel: string
}

export const ResendSlot = ({
  mode,
  canResend,
  onResend,
  resendLabel,
  sentLabel,
}: ResendSlotProps) => {
  const th = useOnbTheme(mode)
  const openness = useSharedValue(canResend ? 1 : 0)

  useEffect(() => {
    openness.value = withTiming(canResend ? 1 : 0, {
      duration: duration.gentle,
      easing: easing.gentle,
    })
  }, [canResend, openness])

  const ghostStyle = useAnimatedStyle(() => ({ opacity: openness.value }))
  const sentenceStyle = useAnimatedStyle(() => ({ opacity: 1 - openness.value }))

  return (
    <View style={styles.slot}>
      <Animated.View
        style={sentenceStyle}
        accessibilityElementsHidden={canResend}
        importantForAccessibility={canResend ? 'no-hide-descendants' : 'yes'}
      >
        <Text
          maxFontSizeMultiplier={1.4}
          style={[typography.label, styles.sentence, { color: th.inkSecondary }]}
        >
          {sentLabel}
        </Text>
      </Animated.View>
      <Animated.View
        style={[styles.ghostLayer, ghostStyle]}
        pointerEvents={canResend ? 'auto' : 'none'}
        accessibilityElementsHidden={!canResend}
        importantForAccessibility={canResend ? 'yes' : 'no-hide-descendants'}
      >
        <QuietAction
          tone="secondary"
          scale="chrome"
          maxFontSizeMultiplier={sizes.fontScaleCeiling.fixed}
          label={resendLabel}
          onPress={onResend}
        />
      </Animated.View>
    </View>
  )
}

const styles = StyleSheet.create({
  slot: {
    minHeight: sizes.touchTarget.comfortable,
    justifyContent: 'center',
  },
  sentence: {
    textAlign: 'center',
  },
  ghostLayer: {
    position: 'absolute',
    left: 0,
    right: 0,
    top: 0,
    bottom: 0,
    alignItems: 'center',
    justifyContent: 'center',
  },
})

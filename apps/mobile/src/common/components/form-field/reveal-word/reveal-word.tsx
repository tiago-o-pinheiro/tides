import { useCallback, useEffect } from 'react'
import { Pressable, StyleSheet, Text } from 'react-native'
import * as Haptics from 'expo-haptics'
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withTiming,
} from 'react-native-reanimated'
import { duration, easing, typography } from '@tides/styleguide'
import {
  useOnbTheme,
  type OnbMode,
} from '../../../../modules/onboarding/components/onboarding.theme'
import { useTheme } from '@tides/ui/theme'

const REST_OPACITY = 0.86
const LIGHT_REST_OPACITY = 0.72
const HIT_SLOP = { top: 14, bottom: 14, left: 16, right: 16 } as const

type RevealWordProps = {
  mode: OnbMode
  revealed: boolean
  showLabel: string
  hideLabel: string
  accessibilityLabel: string
  onToggle: () => void
}

export const RevealWord = ({
  mode,
  revealed,
  showLabel,
  hideLabel,
  accessibilityLabel,
  onToggle,
}: RevealWordProps) => {
  const th = useOnbTheme(mode)
  const { isLight } = useTheme()
  const restOpacity = isLight ? LIGHT_REST_OPACITY : REST_OPACITY
  const swap = useSharedValue(revealed ? 1 : 0)

  useEffect(() => {
    swap.value = withTiming(revealed ? 1 : 0, {
      duration: duration.fast,
      easing: easing.gentle,
    })
  }, [revealed, swap])

  const showStyle = useAnimatedStyle(() => ({ opacity: 1 - swap.value }))
  const hideStyle = useAnimatedStyle(() => ({ opacity: swap.value }))

  const handlePress = useCallback(() => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => {})
    onToggle()
  }, [onToggle])

  const widest = showLabel.length >= hideLabel.length ? showLabel : hideLabel
  const wordStyle = [typography.label, { color: isLight ? th.ink : th.inkSecondary }]

  return (
    <Pressable
      accessibilityRole="switch"
      accessibilityState={{ checked: revealed }}
      accessibilityLabel={accessibilityLabel}
      hitSlop={HIT_SLOP}
      onPress={handlePress}
      style={({ pressed }) => [styles.slot, { opacity: pressed ? 1 : restOpacity }]}
    >
      <Text
        accessibilityElementsHidden
        importantForAccessibility="no-hide-descendants"
        maxFontSizeMultiplier={1.4}
        style={[wordStyle, styles.spacer]}
      >
        {widest}
      </Text>
      <Animated.Text
        accessibilityElementsHidden
        importantForAccessibility="no-hide-descendants"
        maxFontSizeMultiplier={1.4}
        style={[wordStyle, styles.layer, showStyle]}
      >
        {showLabel}
      </Animated.Text>
      <Animated.Text
        accessibilityElementsHidden
        importantForAccessibility="no-hide-descendants"
        maxFontSizeMultiplier={1.4}
        style={[wordStyle, styles.layer, hideStyle]}
      >
        {hideLabel}
      </Animated.Text>
    </Pressable>
  )
}

const styles = StyleSheet.create({
  slot: {
    alignItems: 'flex-end',
    justifyContent: 'center',
  },
  spacer: {
    opacity: 0,
  },
  layer: {
    position: 'absolute',
    right: 0,
    textAlign: 'right',
  },
})

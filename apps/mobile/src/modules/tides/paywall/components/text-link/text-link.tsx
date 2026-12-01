import { useCallback } from 'react'
import { Pressable, StyleSheet, Text, View, type TextStyle } from 'react-native'
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withTiming,
} from 'react-native-reanimated'
import * as Haptics from 'expo-haptics'
import { duration, easing, spacing } from '@tides/styleguide'

type HitSlop = { top: number; bottom: number; left: number; right: number }

type TextLinkProps = {
  label: string
  onPress: () => void
  textStyle: TextStyle
  color: string
  disabled?: boolean
  accessibilityLabel?: string
  accessibilityHint?: string
  maxFontSizeMultiplier?: number
  hitSlop?: HitSlop
}

const HIT_SLOP: HitSlop = {
  top: spacing[3],
  bottom: spacing[3],
  left: spacing[3],
  right: spacing[3],
}

export const TextLink = ({
  label,
  onPress,
  textStyle,
  color,
  disabled = false,
  accessibilityLabel,
  accessibilityHint,
  maxFontSizeMultiplier,
  hitSlop = HIT_SLOP,
}: TextLinkProps) => {
  const underline = useSharedValue(0)
  const underlineStyle = useAnimatedStyle(() => ({ opacity: underline.value }))

  const press = (value: number) => {
    underline.value = withTiming(value, {
      duration: duration.normal,
      easing: easing.gentle,
    })
  }

  const handlePress = useCallback(() => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => {})
    onPress()
  }, [onPress])

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel ?? label}
      accessibilityHint={accessibilityHint}
      accessibilityState={{ disabled }}
      hitSlop={hitSlop}
      disabled={disabled}
      onPressIn={disabled ? undefined : () => press(1)}
      onPressOut={disabled ? undefined : () => press(0)}
      onPress={disabled ? undefined : handlePress}
      style={disabled ? styles.disabled : null}
    >
      <View style={styles.wrap}>
        <Text
          style={[textStyle, { color }]}
          {...(maxFontSizeMultiplier !== undefined
            ? { maxFontSizeMultiplier }
            : {})}
        >
          {label}
        </Text>
        <Animated.View
          pointerEvents="none"
          style={[styles.underline, { backgroundColor: color }, underlineStyle]}
        />
      </View>
    </Pressable>
  )
}

const styles = StyleSheet.create({
  disabled: {
    opacity: 0.4,
  },
  wrap: {
    position: 'relative',
    alignSelf: 'center',
  },
  underline: {
    position: 'absolute',
    bottom: -spacing[1],
    left: 0,
    right: 0,
    height: 1,
  },
})

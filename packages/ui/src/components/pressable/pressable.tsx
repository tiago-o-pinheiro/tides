import { type ReactNode, useCallback } from 'react'
import {
  type AccessibilityRole,
  type AccessibilityState,
  type Insets,
  type LayoutChangeEvent,
  Pressable as RNPressable,
  type StyleProp,
  StyleSheet,
  type ViewStyle,
} from 'react-native'
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withTiming,
} from 'react-native-reanimated'
import { duration, easing, pressScale } from '@tides/styleguide'
import { useReduceMotion } from '../../hooks/use-reduce-motion'
import { useTheme } from '../../hooks/use-theme'

type PressableProps = {
  children: ReactNode
  onPress?: () => void
  onLayout?: (event: LayoutChangeEvent) => void
  subtle?: boolean
  disabled?: boolean
  style?: StyleProp<ViewStyle>
  hitSlop?: Insets
  reduceMotionWash?: boolean
  washRadius?: number
  accessibilityRole?: AccessibilityRole
  accessibilityLabel?: string
  accessibilityHint?: string
  accessibilityState?: AccessibilityState
}

type PressableBodyProps = PressableProps & { washInsteadOfScale: boolean }

const washStyles = StyleSheet.create({
  overlay: { ...StyleSheet.absoluteFillObject },
})

const RADIUS_KEYS = [
  'borderRadius',
  'borderTopLeftRadius',
  'borderTopRightRadius',
  'borderBottomLeftRadius',
  'borderBottomRightRadius',
  'borderTopStartRadius',
  'borderTopEndRadius',
  'borderBottomStartRadius',
  'borderBottomEndRadius',
] as const

const flattenStyle = (style: StyleProp<ViewStyle>): ViewStyle =>
  Array.isArray(style)
    ? Object.assign({}, ...(style as readonly StyleProp<ViewStyle>[]).map((item) => flattenStyle(item)))
    : ((style || {}) as ViewStyle)

export const washShapeOf = (style: StyleProp<ViewStyle>, washRadius: number | undefined): ViewStyle => {
  if (washRadius !== undefined) return { borderRadius: washRadius }
  const flat = flattenStyle(style)
  const shape: Record<string, unknown> = {}
  for (const key of RADIUS_KEYS) if (flat[key] !== undefined) shape[key] = flat[key]
  return shape as ViewStyle
}

const PressWashOverlay = ({ opacity, shape }: { opacity: { value: number }; shape: ViewStyle }) => {
  const { colors } = useTheme()
  const animatedStyle = useAnimatedStyle(() => ({ opacity: opacity.value }))
  return (
    <Animated.View
      pointerEvents="none"
      style={[washStyles.overlay, shape, { backgroundColor: colors.material.cardWashPress }, animatedStyle]}
    />
  )
}

const PressableBody = ({
  children,
  onPress,
  onLayout,
  subtle = false,
  disabled = false,
  style,
  hitSlop,
  accessibilityRole,
  accessibilityLabel,
  accessibilityHint,
  accessibilityState,
  washRadius,
  washInsteadOfScale,
}: PressableBodyProps) => {
  const scale = useSharedValue(1)
  const wash = useSharedValue(0)
  const target = subtle ? pressScale.subtle : pressScale.default

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
  }))

  const handlePressIn = useCallback(() => {
    if (washInsteadOfScale) {
      wash.value = 1
      return
    }
    scale.value = withTiming(target, {
      duration: duration.fast,
      easing: easing.gentle,
    })
  }, [scale, wash, target, washInsteadOfScale])

  const handlePressOut = useCallback(() => {
    if (washInsteadOfScale) {
      wash.value = 0
      return
    }
    scale.value = withTiming(1, {
      duration: duration.fast,
      easing: easing.gentle,
    })
  }, [scale, wash, washInsteadOfScale])

  return (
    <RNPressable
      onPress={onPress}
      onPressIn={handlePressIn}
      onPressOut={handlePressOut}
      onLayout={onLayout}
      disabled={disabled}
      hitSlop={hitSlop}
      accessibilityRole={accessibilityRole}
      accessibilityLabel={accessibilityLabel}
      accessibilityHint={accessibilityHint}
      accessibilityState={accessibilityState}
    >
      <Animated.View style={[washInsteadOfScale ? null : animatedStyle, style]}>
        {children}
        {washInsteadOfScale ? <PressWashOverlay opacity={wash} shape={washShapeOf(style, washRadius)} /> : null}
      </Animated.View>
    </RNPressable>
  )
}

const WashAwarePressable = (props: PressableProps) => {
  const reduceMotion = useReduceMotion()
  return <PressableBody {...props} washInsteadOfScale={reduceMotion} />
}

export const Pressable = (props: PressableProps) =>
  props.reduceMotionWash === false ? (
    <PressableBody {...props} washInsteadOfScale={false} />
  ) : (
    <WashAwarePressable {...props} />
  )

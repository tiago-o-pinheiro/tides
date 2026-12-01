import { useEffect, useMemo } from 'react'
import { Platform, Text, useWindowDimensions, View } from 'react-native'
import { BlurView } from 'expo-blur'
import * as Haptics from 'expo-haptics'
import Animated, {
  cancelAnimation,
  runOnJS,
  useAnimatedStyle,
  useSharedValue,
  withDelay,
  withSequence,
  withTiming,
} from 'react-native-reanimated'
import { useSafeAreaInsets } from 'react-native-safe-area-context'
import { blurBy, duration, easing, sizes } from '@tides/styleguide'
import { useReduceMotion } from '../../hooks/use-reduce-motion'
import { computeVisibleMs } from '../../lib/reading-dwell'
import {
  HAZE_BOTTOM_GAP,
  HAZE_HORIZONTAL_INSET,
  HAZE_MAX_WIDTH,
  HAZE_VIEWPORT_RATIO,
  stylesFor,
} from './styles'
import type { HazeMessage, HazeTone } from './haze-host.types'
import { byScheme, useTheme } from '@tides/ui/theme'

const supportsDimezisBlur =
  Platform.OS === 'ios' ||
  (Platform.OS === 'android' && Number(Platform.Version) >= 31)

const washByToneFor = byScheme((colors): Record<HazeTone, string> => ({
  whisper: colors.material.hazeWashWhisper,
  acknowledged: colors.material.hazeWashAck,
  unmet: colors.material.hazeWashUnmet,
}))

const REPLACE_GAP_MS = 150

type HazeHostProps = {
  current: HazeMessage | null
  generation: number
  bottomClearance: number | null
  onDismissed: () => void
}

export const HazeHost = ({ current, generation, bottomClearance, onDismissed }: HazeHostProps) => {
  const { isLight: isLightTheme, scheme } = useTheme()
  const WASH_BY_TONE = washByToneFor(scheme)
  const styles = stylesFor(scheme)
  const insets = useSafeAreaInsets()
  const { width: viewportWidth } = useWindowDimensions()
  const reduceMotion = useReduceMotion()

  const bandMaxWidth = useMemo(() => {
    const fromViewport = viewportWidth * HAZE_VIEWPORT_RATIO
    const capped = Math.min(fromViewport, HAZE_MAX_WIDTH)
    return Math.max(0, capped - HAZE_HORIZONTAL_INSET * 2)
  }, [viewportWidth])

  const opacity = useSharedValue(0)

  useEffect(() => {
    if (!current) {
      cancelAnimation(opacity)
      opacity.value = 0
      return undefined
    }

    const visibleMs = current.durationMs ?? computeVisibleMs(current.message.length)

    if (current.tone === 'acknowledged' || current.tone === 'unmet') {
      Haptics
        .impactAsync(Haptics.ImpactFeedbackStyle.Light)
        .catch(() => {})
    }

    if (reduceMotion) {
      opacity.value = 1
      const dismissTimer = setTimeout(() => {
        opacity.value = 0
        onDismissed()
      }, visibleMs)
      return () => {
        clearTimeout(dismissTimer)
      }
    }

    opacity.value = 0
    opacity.value = withSequence(
      withTiming(1, { duration: duration.slow, easing: easing.gentle }),
      withDelay(
        visibleMs,
        withTiming(
          0,
          { duration: duration.background, easing: easing.gentle },
          (finished) => {
            if (finished) runOnJS(onDismissed)()
          },
        ),
      ),
    )
    return undefined
  }, [current, generation, reduceMotion, opacity, onDismissed])

  const animatedStyle = useAnimatedStyle(() => ({
    opacity: opacity.value,
  }))

  if (!current) return null

  const wash = WASH_BY_TONE[current.tone ?? 'whisper']
  const blurIntensity =
    Platform.OS === 'ios' ? blurBy[scheme].haze.ios : blurBy[scheme].haze.android

  return (
    <View
      pointerEvents="none"
      style={[
        styles.root,
        {
          bottom: (bottomClearance ?? insets.bottom) + HAZE_BOTTOM_GAP,
          paddingHorizontal: HAZE_HORIZONTAL_INSET,
        },
      ]}
    >
      <Animated.View
        accessibilityLiveRegion="polite"
        accessibilityLabel={current.message}
        style={[
          styles.band,
          { maxWidth: bandMaxWidth },
          animatedStyle,
        ]}
      >
        <BlurView
          intensity={blurIntensity}
          tint={isLightTheme ? 'light' : 'dark'}
          {...(supportsDimezisBlur
            ? { experimentalBlurMethod: 'dimezisBlurView' as const }
            : {})}
          style={styles.wash}
        />
        <View pointerEvents="none" style={[styles.wash, { backgroundColor: wash }]} />
        <Text
          style={styles.text}
          numberOfLines={sizes.haze.maxLines}
          maxFontSizeMultiplier={sizes.fontScaleCeiling.fixed}
          ellipsizeMode="tail"
        >
          {current.message}
        </Text>
        <View style={styles.hairlineTop} />
        <View style={styles.hairline} />
      </Animated.View>
    </View>
  )
}

export { REPLACE_GAP_MS }

import { useEffect } from 'react'
import {
  interpolate,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withTiming,
  type SharedValue,
} from 'react-native-reanimated'
import { duration, easing, pressScale, spacing } from '@tides/styleguide'

const DRAG_FADE_THRESHOLD = spacing[14]
const DRAG_OPACITY_FLOOR = 0.4

type UseModalMotionResult = {
  containerStyle: ReturnType<typeof useAnimatedStyle>
  dragY: SharedValue<number>
  reducedMotion: boolean
}

export const useModalMotion = (visible: boolean): UseModalMotionResult => {
  const reducedMotion = useReducedMotion()
  const progress = useSharedValue(visible ? 1 : 0)
  const dragY = useSharedValue(0)

  useEffect(() => {
    if (visible) {
      dragY.value = 0
      progress.value = withTiming(1, {
        duration: duration.gentle,
        easing: easing.silk,
      })
      return
    }
    progress.value = withTiming(0, {
      duration: duration.normal,
      easing: easing.exit,
    })
  }, [visible, progress, dragY])

  const containerStyle = useAnimatedStyle(() => {
    if (reducedMotion) {
      return { opacity: progress.value }
    }
    const scale =
      pressScale.subtle + progress.value * (1 - pressScale.subtle)
    const dragProgress = interpolate(
      dragY.value,
      [0, DRAG_FADE_THRESHOLD],
      [0, 1],
      'clamp',
    )
    return {
      opacity: progress.value * (1 - dragProgress * DRAG_OPACITY_FLOOR),
      transform: [{ translateY: dragY.value }, { scale }],
    }
  })

  return { containerStyle, dragY, reducedMotion }
}

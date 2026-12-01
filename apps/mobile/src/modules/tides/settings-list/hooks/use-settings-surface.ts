import { useCallback, useEffect } from 'react'
import { BackHandler, Keyboard, useWindowDimensions } from 'react-native'
import * as Haptics from 'expo-haptics'
import { type NativeGesture } from 'react-native-gesture-handler'
import {
  runOnJS,
  useAnimatedScrollHandler,
  useAnimatedStyle,
  useSharedValue,
  withTiming,
} from 'react-native-reanimated'
import { duration, easing } from '@tides/styleguide'
import { useModalDragDismiss } from '../../../../common/hooks/use-modal-drag-dismiss'
import { useReduceMotion } from '../../../../common/hooks/use-reduce-motion'
import type { SettingsStagePhase } from './use-settings-stage'

const SCROLL_TOP_EPSILON = 2

type UseSettingsSurfaceArgs = {
  onClose: () => void
  onDismissStart?: () => void
  target: SettingsStagePhase
  detailIsRoot: boolean
  closeDetail: () => void
  listNativeGesture: NativeGesture
}

export const useSettingsSurface = ({
  onClose,
  onDismissStart,
  target,
  detailIsRoot,
  closeDetail,
  listNativeGesture,
}: UseSettingsSurfaceArgs) => {
  const reduceMotion = useReduceMotion()
  const { height: screenHeight } = useWindowDimensions()

  const translateY = useSharedValue(screenHeight)
  const opacity = useSharedValue(0)
  const dragY = useSharedValue(0)
  const isDismissing = useSharedValue(false)
  const isDetailOpen = useSharedValue(target === 'detail')
  const dragEnabled = useSharedValue(target === 'list')

  useEffect(() => {
    isDetailOpen.value = target === 'detail'
    dragEnabled.value = target === 'list'
  }, [target, isDetailOpen, dragEnabled])

  useEffect(() => {
    const config = {
      duration: reduceMotion ? duration.normal : duration.stage,
      easing: reduceMotion ? easing.gentle : easing.silk,
    }
    opacity.value = withTiming(1, config)
    if (reduceMotion) {
      translateY.value = 0
    } else {
      translateY.value = withTiming(0, config)
    }
    // Runs once, on the surface's own mount — the entry animation is not
    // re-triggered by later prop changes.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  const dismiss = useCallback(() => {
    if (isDismissing.value) return
    isDismissing.value = true
    onDismissStart?.()
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => {})

    const finish = () => {
      isDismissing.value = false
      onClose()
    }

    const config = {
      duration: reduceMotion ? duration.normal : duration.background,
      easing: reduceMotion ? easing.gentle : easing.exit,
    }
    opacity.value = withTiming(0, config, (finished) => {
      if (finished) runOnJS(finish)()
    })
    if (!reduceMotion) {
      translateY.value = withTiming(screenHeight, config)
    }
  }, [
    isDismissing,
    onDismissStart,
    onClose,
    opacity,
    translateY,
    reduceMotion,
    screenHeight,
  ])

  const dragGesture = useModalDragDismiss({
    dragY,
    reducedMotion: reduceMotion,
    onDismiss: dismiss,
    enabled: dragEnabled,
    simultaneousWith: listNativeGesture,
  })

  useEffect(() => {
    const handleBackPress = (): boolean => {
      Keyboard.dismiss()
      if (target === 'detail') {
        if (detailIsRoot) {
          dismiss()
        } else {
          closeDetail()
        }
        return true
      }
      dismiss()
      return true
    }
    const subscription = BackHandler.addEventListener(
      'hardwareBackPress',
      handleBackPress,
    )
    return () => subscription.remove()
  }, [target, detailIsRoot, closeDetail, dismiss])

  const scrollHandler = useAnimatedScrollHandler((event) => {
    dragEnabled.value =
      event.contentOffset.y <= SCROLL_TOP_EPSILON && !isDetailOpen.value
  })

  const surfaceStyle = useAnimatedStyle(() => ({
    opacity: opacity.value,
    transform: [{ translateY: translateY.value + dragY.value }],
  }))

  return { surfaceStyle, dismiss, dragGesture, scrollHandler } as const
}

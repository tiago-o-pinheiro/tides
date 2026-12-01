import { useEffect, useState } from 'react'
import {
  runOnJS,
  useAnimatedStyle,
  useSharedValue,
  withTiming,
  type SharedValue,
} from 'react-native-reanimated'
import { duration, easing } from '@tides/styleguide'

type UseAuthSheetRiseArgs = {
  visible: boolean
  reduceMotion: boolean
  sheetHeight: SharedValue<number>
  dragY: SharedValue<number>
  unmeasuredRise: number
}

export const useAuthSheetRise = ({
  visible,
  reduceMotion,
  sheetHeight,
  dragY,
  unmeasuredRise,
}: UseAuthSheetRiseArgs) => {
  const [rendered, setRendered] = useState(visible)
  const progress = useSharedValue(0)

  useEffect(() => {
    if (visible) {
      setRendered(true)
      dragY.value = 0
      progress.value = withTiming(1, {
        duration: duration.overlayFade,
        easing: easing.silk,
      })
      return
    }
    progress.value = withTiming(
      0,
      { duration: duration.gentle, easing: easing.exit },
      (finished) => {
        if (finished === true) {
          dragY.value = 0
          runOnJS(setRendered)(false)
        }
      },
    )
  }, [visible, progress, dragY])

  const mounted = visible || rendered

  const backdropStyle = useAnimatedStyle(() => ({ opacity: progress.value }))

  const sheetStyle = useAnimatedStyle(() => {
    if (reduceMotion) return { opacity: progress.value }
    const rise = sheetHeight.value > 0 ? sheetHeight.value : unmeasuredRise
    return {
      opacity: 1,
      transform: [{ translateY: (1 - progress.value) * rise + dragY.value }],
    }
  })

  return { mounted, backdropStyle, sheetStyle } as const
}

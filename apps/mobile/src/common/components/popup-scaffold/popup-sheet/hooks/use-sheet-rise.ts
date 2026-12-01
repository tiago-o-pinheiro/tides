import { useEffect, useState } from 'react'
import {
  runOnJS,
  useAnimatedStyle,
  useSharedValue,
  withTiming,
  type SharedValue,
} from 'react-native-reanimated'
import { duration, easing } from '@tides/styleguide'

type UseSheetRiseArgs = {
  visible: boolean
  reduceMotion: boolean
  sheetHeight: SharedValue<number>
  dragY: SharedValue<number>
  /**
   * Travel used before `onLayout` reports. Overshooting starts the sheet lower
   * for one frame; undershooting shows its top edge already on screen.
   */
  unmeasuredRise: number
}

export const useSheetRise = ({
  visible,
  reduceMotion,
  sheetHeight,
  dragY,
  unmeasuredRise,
}: UseSheetRiseArgs) => {
  const [rendered, setRendered] = useState(visible)
  const backdropProgress = useSharedValue(0)
  const sheetProgress = useSharedValue(0)

  useEffect(() => {
    if (visible) {
      setRendered(true)
      dragY.value = 0
      backdropProgress.value = withTiming(1, {
        duration: duration.gentle,
        easing: easing.gentle,
      })
      sheetProgress.value = withTiming(1, {
        duration: reduceMotion ? duration.normal : duration.expand,
        easing: reduceMotion ? easing.gentle : easing.silk,
      })
      return
    }
    backdropProgress.value = withTiming(0, {
      duration: duration.normal,
      easing: easing.exit,
    })
    sheetProgress.value = withTiming(
      0,
      {
        duration: reduceMotion ? duration.normal : duration.slow,
        easing: easing.exit,
      },
      (finished) => {
        if (finished === true) runOnJS(setRendered)(false)
      },
    )
  }, [visible, reduceMotion, backdropProgress, sheetProgress, dragY])

  /**
   * Derived, never latched by an effect: the sheet has to mount in the very
   * commit that carries the press, and an effect-set flag costs a second
   * commit the user reads as a delay. `rendered` only holds the sheet in the
   * tree while it exits.
   */
  const mounted = visible || rendered

  const backdropStyle = useAnimatedStyle(() => ({
    opacity: backdropProgress.value,
  }))

  const sheetStyle = useAnimatedStyle(() => {
    if (reduceMotion) return { opacity: sheetProgress.value }
    const rise = sheetHeight.value > 0 ? sheetHeight.value : unmeasuredRise
    return {
      opacity: 1,
      transform: [{ translateY: (1 - sheetProgress.value) * rise + dragY.value }],
    }
  })

  return { mounted, backdropStyle, sheetStyle } as const
}

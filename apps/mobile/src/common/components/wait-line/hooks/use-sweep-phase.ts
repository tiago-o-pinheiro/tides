import { useEffect } from 'react'
import {
  cancelAnimation,
  useSharedValue,
  withRepeat,
  withSequence,
  withTiming,
  type SharedValue,
} from 'react-native-reanimated'
import { duration, easing } from '@tides/styleguide'

export const useSweepPhase = (active: boolean): SharedValue<number> => {
  const phase = useSharedValue(1)

  useEffect(() => {
    if (!active) {
      cancelAnimation(phase)
      phase.value = 1
      return
    }

    phase.value = withRepeat(
      withSequence(
        withTiming(0, { duration: 0 }),
        withTiming(1, { duration: duration.sweepPass, easing: easing.sweep }),
        withTiming(1, { duration: duration.sweepDwell }),
      ),
      -1,
      false,
    )

    return () => cancelAnimation(phase)
  }, [active, phase])

  return phase
}

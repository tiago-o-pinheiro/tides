import {
  type EasingFunction,
  withRepeat,
  withSequence,
  withTiming,
} from 'react-native-reanimated'

type Options = {
  currentValue: number
  from: number
  to: number
  duration: number
  easing: EasingFunction
}

export const resumableBreathLoop = ({
  currentValue,
  from,
  to,
  duration,
  easing,
}: Options): number => {
  'worklet'
  const totalSpan = Math.abs(to - from)
  const remainingSpan = Math.abs(to - currentValue)
  const firstLegDuration =
    totalSpan === 0 ? duration : Math.round(duration * (remainingSpan / totalSpan))

  return withSequence(
    withTiming(to, { duration: firstLegDuration, easing }),
    withRepeat(
      withSequence(
        withTiming(from, { duration, easing }),
        withTiming(to, { duration, easing }),
      ),
      -1,
      false,
    ),
  )
}

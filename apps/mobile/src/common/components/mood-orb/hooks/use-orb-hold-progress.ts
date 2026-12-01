import { useEffect } from 'react'
import {
  type SharedValue,
  useDerivedValue,
  useReducedMotion,
  useSharedValue,
  withTiming,
} from 'react-native-reanimated'
import { duration, easing } from '@tides/styleguide'

type Options = {
  glowProgress?: SharedValue<number> | number
  commitPulse?: SharedValue<number> | number
}

export const useOrbHoldProgress = ({ glowProgress, commitPulse }: Options) => {
  const reducedMotion = useReducedMotion()

  const localGlowProgress = useSharedValue(0)
  useEffect(() => {
    if (typeof glowProgress === 'number') {
      localGlowProgress.value = withTiming(glowProgress, {
        duration: duration.gentle,
        easing: easing.gentle,
      })
    }
  }, [glowProgress, localGlowProgress])
  const resolvedGlowProgress = useDerivedValue<number>(() => {
    if (glowProgress === undefined) return 0
    if (typeof glowProgress === 'number') return localGlowProgress.value
    return glowProgress.value
  })

  const localCommitPulse = useSharedValue(0)
  useEffect(() => {
    if (typeof commitPulse === 'number') {
      localCommitPulse.value = withTiming(commitPulse, {
        duration: duration.gentle,
        easing: easing.gentle,
      })
    }
  }, [commitPulse, localCommitPulse])
  const resolvedCommitPulse = useDerivedValue<number>(() => {
    if (commitPulse === undefined) return 0
    if (typeof commitPulse === 'number') return localCommitPulse.value
    if (reducedMotion) return 0
    return commitPulse.value
  })

  return { reducedMotion, resolvedGlowProgress, resolvedCommitPulse } as const
}

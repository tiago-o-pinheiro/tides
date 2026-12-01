import { useEffect } from 'react'
import * as Haptics from 'expo-haptics'
import {
  useSharedValue,
  withSequence,
  withTiming,
} from 'react-native-reanimated'
import { duration, easing } from '@tides/styleguide'
import { useReduceMotion } from '../../../common/hooks/use-reduce-motion'
import { dailyBeatsCache } from '../../../core/services/cache'
import { claimHeldCommitBeat, localDayKeyNow } from '../lib/daily-beats'
import { consumeHeldReachedBySave } from '../lib/held-arrival'

export const useHeldCommitBeat = () => {
  const reduceMotion = useReduceMotion()
  const commitPulse = useSharedValue(0)

  useEffect(() => {
    const reachedBySave = consumeHeldReachedBySave()
    if (reduceMotion) return

    let cancelled = false
    const bloomOnce = () => {
      if (cancelled) return
      if (!claimHeldCommitBeat(localDayKeyNow())) return
      commitPulse.value = withSequence(
        withTiming(1, { duration: duration.bloomIn, easing: easing.gentle }),
        withTiming(0, { duration: duration.bloomOut, easing: easing.gentle }),
      )
      if (reachedBySave) return
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => {})
    }

    if (dailyBeatsCache.isHydrated()) {
      bloomOnce()
    } else {
      void dailyBeatsCache.whenHydrated().then(bloomOnce)
    }

    return () => {
      cancelled = true
    }
  }, [commitPulse, reduceMotion])

  return { commitPulse } as const
}

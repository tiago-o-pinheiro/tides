import { useCallback, useEffect, useState } from 'react'
import { runOnJS, useSharedValue, withTiming } from 'react-native-reanimated'
import { duration, easing } from '@tides/styleguide'
import { useReduceMotion } from '../../../../../../common/hooks/use-reduce-motion'

export type UnfoldStage = 'folded' | 'unfolding' | 'open'

const UNFOLD = { duration: duration.unfold, easing: easing.silk }

export const useWordsUnfold = () => {
  const reduceMotion = useReduceMotion()
  const [stage, setStage] = useState<UnfoldStage>('folded')
  const progress = useSharedValue(0)

  useEffect(() => {
    if (stage !== 'unfolding') return
    progress.value = withTiming(1, UNFOLD, (finished) => {
      if (finished) runOnJS(setStage)('open')
    })
  }, [stage, progress])

  const unfold = useCallback(() => {
    if (reduceMotion) {
      progress.value = 1
      setStage('open')
      return
    }
    setStage('unfolding')
  }, [reduceMotion, progress])

  return { stage, progress, unfold } as const
}

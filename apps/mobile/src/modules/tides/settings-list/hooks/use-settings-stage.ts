import { useCallback, useState } from 'react'
import {
  Extrapolation,
  interpolate,
  runOnJS,
  useAnimatedStyle,
  useSharedValue,
  withSequence,
  withTiming,
} from 'react-native-reanimated'
import { duration, easing, revealTranslateY } from '@tides/styleguide'
import { useReduceMotion } from '../../../../common/hooks/use-reduce-motion'
import type { SettingsDetailRoute } from '../tree/settings-sections.types'

type UseSettingsStageArgs = {
  initialDetail?: SettingsDetailRoute
}

export type SettingsStagePhase = 'list' | 'detail'

// stage: 0 = list, 1 = detail — disjoint interpolation ranges guarantee against double exposure (§2.1).
export const listStageOpacity = (stage: number): number => {
  'worklet'
  return interpolate(stage, [0, 0.5], [1, 0], Extrapolation.CLAMP)
}

export const listStageTranslateY = (stage: number): number => {
  'worklet'
  return interpolate(stage, [0, 0.5], [0, revealTranslateY], Extrapolation.CLAMP)
}

export const detailStageOpacity = (stage: number): number => {
  'worklet'
  return interpolate(stage, [0.5, 1], [0, 1], Extrapolation.CLAMP)
}

export const detailStageTranslateY = (stage: number): number => {
  'worklet'
  return interpolate(stage, [0.5, 1], [revealTranslateY, 0], Extrapolation.CLAMP)
}

export const useSettingsStage = ({ initialDetail }: UseSettingsStageArgs) => {
  const reduceMotion = useReduceMotion()
  const startsOnDetail = initialDetail !== undefined

  const [rendered, setRendered] = useState<SettingsDetailRoute | null>(
    initialDetail ?? null,
  )
  const [stagePhase, setStagePhase] = useState<SettingsStagePhase>(
    startsOnDetail ? 'detail' : 'list',
  )
  const [target, setTarget] = useState<SettingsStagePhase>(
    startsOnDetail ? 'detail' : 'list',
  )

  const stage = useSharedValue(startsOnDetail ? 1 : 0)

  const listStyle = useAnimatedStyle(() => {
    const opacity = listStageOpacity(stage.value)
    if (reduceMotion) return { opacity }
    return { opacity, transform: [{ translateY: listStageTranslateY(stage.value) }] }
  })

  const detailStyle = useAnimatedStyle(() => {
    const opacity = detailStageOpacity(stage.value)
    if (reduceMotion) return { opacity }
    return { opacity, transform: [{ translateY: detailStageTranslateY(stage.value) }] }
  })

  const openDetail = useCallback(
    (route: SettingsDetailRoute) => {
      const alreadyTargetingDetail = target === 'detail'
      setTarget('detail')
      setRendered(route)
      if (alreadyTargetingDetail) return
      stage.value = withSequence(
        withTiming(
          0.5,
          { duration: duration.normal, easing: reduceMotion ? easing.gentle : easing.exit },
          (finished) => {
            if (finished) runOnJS(setStagePhase)('detail')
          },
        ),
        withTiming(1, {
          duration: reduceMotion ? duration.normal : duration.gentle,
          easing: reduceMotion ? easing.gentle : easing.silk,
        }),
      )
    },
    [target, stage, reduceMotion],
  )

  const closeDetail = useCallback(() => {
    const alreadyTargetingList = target === 'list'
    setTarget('list')
    if (alreadyTargetingList) return
    stage.value = withSequence(
      withTiming(
        0.5,
        { duration: duration.normal, easing: reduceMotion ? easing.gentle : easing.exit },
        (finished) => {
          if (finished) runOnJS(setStagePhase)('list')
        },
      ),
      withTiming(
        0,
        {
          duration: reduceMotion ? duration.normal : duration.gentle,
          easing: reduceMotion ? easing.gentle : easing.silk,
        },
        (finished) => {
          if (finished) runOnJS(setRendered)(null)
        },
      ),
    )
  }, [target, stage, reduceMotion])

  return {
    detail: rendered,
    target,
    stagePhase,
    openDetail,
    closeDetail,
    stage: { listStyle, detailStyle },
  } as const
}

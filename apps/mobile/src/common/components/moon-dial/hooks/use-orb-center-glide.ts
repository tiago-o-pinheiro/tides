import { useEffect, useRef } from 'react'
import { type View } from 'react-native'
import Animated, {
  measure,
  runOnUI,
  useAnimatedRef,
  useReducedMotion,
  useSharedValue,
  withTiming,
} from 'react-native-reanimated'
import { duration, easing } from '@tides/styleguide'

export const useOrbCenterGlide = (ready: boolean) => {
  const reducedMotion = useReducedMotion()
  const rootRef = useAnimatedRef<View>()
  const orbRef = useAnimatedRef<Animated.View>()
  const centerOffsetY = useSharedValue(0)
  const wasReadyRef = useRef(ready)

  useEffect(() => {
    if (reducedMotion || ready) return

    const seedCenterOffset = () => {
      'worklet'
      const root = measure(rootRef)
      const orb = measure(orbRef)
      if (root === null || orb === null) return
      const bodyCenterY = root.pageY + root.height / 2
      const restCenterY = orb.pageY + orb.height / 2
      centerOffsetY.value = bodyCenterY - restCenterY
    }
    runOnUI(seedCenterOffset)()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  useEffect(() => {
    if (ready === wasReadyRef.current) return
    wasReadyRef.current = ready

    if (!ready || reducedMotion) return
    centerOffsetY.value = withTiming(0, { duration: duration.breeze, easing: easing.silk })
  }, [ready, reducedMotion, centerOffsetY])

  return { rootRef, orbRef, centerOffsetY } as const
}

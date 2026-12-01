import { type ReactNode } from 'react'
import Animated, { FadeIn } from 'react-native-reanimated'
import { easing, sizes } from '@tides/styleguide'

type RiseProps = {
  children: ReactNode
  play: boolean
  delayMs: number
  durationMs: number
}

export const Rise = ({ children, play, delayMs, durationMs }: RiseProps) => {
  const motionProps = play
    ? {
        entering: FadeIn.duration(durationMs)
          .delay(delayMs)
          .easing(easing.silk)
          .withInitialValues({
            transform: [{ translateY: sizes.arrival.riseTranslateY }],
          }),
      }
    : {}

  return <Animated.View {...motionProps}>{children}</Animated.View>
}

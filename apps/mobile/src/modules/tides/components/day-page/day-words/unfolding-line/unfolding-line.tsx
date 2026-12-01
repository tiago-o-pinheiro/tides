import { type ReactNode } from 'react'
import Animated, { useAnimatedStyle, type SharedValue } from 'react-native-reanimated'

type UnfoldingLineProps = {
  progress: SharedValue<number>
  restingOpacity: number
  children: ReactNode
}

export const UnfoldingLine = ({ progress, restingOpacity, children }: UnfoldingLineProps) => {
  const style = useAnimatedStyle(() => ({
    opacity: restingOpacity + (1 - restingOpacity) * progress.value,
  }))

  return <Animated.View style={style}>{children}</Animated.View>
}

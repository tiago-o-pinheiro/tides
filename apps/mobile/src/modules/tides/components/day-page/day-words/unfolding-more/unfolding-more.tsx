import { type ReactNode } from 'react'
import Animated, { useAnimatedStyle, type SharedValue } from 'react-native-reanimated'

type UnfoldingMoreProps = {
  progress: SharedValue<number>
  children: ReactNode
}

export const UnfoldingMore = ({ progress, children }: UnfoldingMoreProps) => {
  const style = useAnimatedStyle(() => ({ opacity: progress.value }))

  return <Animated.View style={style}>{children}</Animated.View>
}

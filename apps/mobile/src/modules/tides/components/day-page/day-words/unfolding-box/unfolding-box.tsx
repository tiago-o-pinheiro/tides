import { type ReactNode } from 'react'
import { StyleSheet } from 'react-native'
import Animated, { type SharedValue } from 'react-native-reanimated'
import { useUnfoldHeight } from './hooks/use-unfold-height'

type UnfoldingBoxProps = {
  progress: SharedValue<number>
  unfolding: boolean
  openHeight: number | null
  children: ReactNode
}

export const UnfoldingBox = ({ progress, unfolding, openHeight, children }: UnfoldingBoxProps) => {
  const { handleLayout, heightStyle } = useUnfoldHeight({ progress, unfolding, openHeight })

  return (
    <Animated.View style={[unfolding ? styles.clipped : null, heightStyle]} onLayout={handleLayout}>
      {children}
    </Animated.View>
  )
}

const styles = StyleSheet.create({
  clipped: {
    overflow: 'hidden',
  },
})

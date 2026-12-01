import { type ComponentProps } from 'react'
import type Animated from 'react-native-reanimated'

type AnimatedViewProps = ComponentProps<typeof Animated.View>

export type SectionMotionProps = {
  entering?: AnimatedViewProps['entering'] | undefined
  layout?: AnimatedViewProps['layout'] | undefined
}

export type SectionMotion = Pick<AnimatedViewProps, 'entering' | 'layout'>

import { type ReactNode } from 'react'
import { View } from 'react-native'
import Animated, { FadeIn, FadeOut } from 'react-native-reanimated'
import { duration, easing } from '@tides/styleguide'
import { useReduceMotion } from '../../common/hooks/use-reduce-motion'
import { stylesFor } from './styles'
import { useTheme } from '@tides/ui/theme'

type ShellBranchProps = { children: ReactNode }

export const ShellBranch = ({ children }: ShellBranchProps) => {
  const { scheme } = useTheme()
  const styles = stylesFor(scheme)
  const reduceMotion = useReduceMotion()
  if (reduceMotion) {
    return <View style={styles.canvas}>{children}</View>
  }
  return (
    <Animated.View
      style={styles.canvas}
      entering={FadeIn.duration(duration.breeze).easing(easing.silk)}
      exiting={FadeOut.duration(duration.gentle).easing(easing.exit)}
    >
      {children}
    </Animated.View>
  )
}

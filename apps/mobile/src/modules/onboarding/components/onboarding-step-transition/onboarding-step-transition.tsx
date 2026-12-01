import { type ReactNode } from 'react'
import { StyleSheet } from 'react-native'
import Animated from 'react-native-reanimated'
import { useDriftTransition } from '../../../../common/hooks/use-drift-transition'


type OnboardingStepTransitionProps = {
  children: ReactNode
}

export const OnboardingStepTransition = ({
  children,
}: OnboardingStepTransitionProps) => {
  const { entering, exiting } = useDriftTransition()
  return (
    <Animated.View style={styles.root} entering={entering} exiting={exiting}>
      {children}
    </Animated.View>
  )
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
  },
})

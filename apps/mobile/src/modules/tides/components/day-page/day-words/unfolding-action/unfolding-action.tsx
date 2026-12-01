import { type ReactNode } from 'react'
import { StyleSheet } from 'react-native'
import Animated, { type SharedValue } from 'react-native-reanimated'
import { spacing } from '@tides/styleguide'
import { useLeavingAction } from './hooks/use-leaving-action'

type UnfoldingActionProps = {
  progress: SharedValue<number>
  leaving: boolean
  children: ReactNode
}

export const UnfoldingAction = ({ progress, leaving, children }: UnfoldingActionProps) => {
  const { handleLayout, restingTop, fadeStyle } = useLeavingAction({ progress, leaving })
  const leavingInPlace = leaving && restingTop !== null

  return (
    <Animated.View
      onLayout={handleLayout}
      style={[styles.action, leavingInPlace ? [styles.leaving, { top: restingTop }, fadeStyle] : null]}
      pointerEvents={leaving ? 'none' : 'auto'}
      accessibilityElementsHidden={leaving}
      importantForAccessibility={leaving ? 'no-hide-descendants' : 'auto'}
    >
      {children}
    </Animated.View>
  )
}

const styles = StyleSheet.create({
  action: {
    alignItems: 'flex-start',
    marginTop: spacing[4],
  },
  leaving: {
    position: 'absolute',
    left: 0,
    right: 0,
    marginTop: 0,
  },
})

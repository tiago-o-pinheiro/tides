import { type ReactNode } from 'react'
import { StyleSheet } from 'react-native'
import Animated from 'react-native-reanimated'
import { useRecede } from './hooks/use-recede'

type RecedingShellProps = {
  receded: boolean
  dimOpacity?: boolean
  children: ReactNode
}

export const RecedingShell = ({ receded, dimOpacity, children }: RecedingShellProps) => {
  const style = useRecede(receded, { dimOpacity })
  return <Animated.View style={[styles.fill, style]}>{children}</Animated.View>
}

const styles = StyleSheet.create({
  fill: {
    flex: 1,
  },
})

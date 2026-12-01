import { type ReactNode } from 'react'
import { StyleSheet, View } from 'react-native'
import Animated from 'react-native-reanimated'
import { useDriftTransition } from '../../hooks/use-drift-transition'


type TabContentHostProps = {
  tabKey: string
  children: ReactNode
}

export const TabContentHost = ({ tabKey, children }: TabContentHostProps) => {
  const { entering, exiting } = useDriftTransition()

  return (
    <View style={styles.root} pointerEvents="box-none">
      <Animated.View
        key={tabKey}
        entering={entering}
        exiting={exiting}
        style={styles.layer}
      >
        {children}
      </Animated.View>
    </View>
  )
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
  },
  layer: {
    flex: 1,
  },
})

import { type ReactNode } from 'react'
import { StyleSheet, View, type ViewStyle } from 'react-native'
import Animated, { type AnimatedStyle } from 'react-native-reanimated'
import { layout, sizes } from '@tides/styleguide'
import { useHazeClearance } from '../../../../../common/components'

type AccessoryBarProps = {
  barStyle: AnimatedStyle<ViewStyle>
  lift: number
  micSlot?: ReactNode
  children: ReactNode
}

const styles = StyleSheet.create({
  bar: {
    position: 'absolute',
    left: 0,
    right: 0,
    height: sizes.composer.accessoryBar,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: layout.screenGutter,
  },
  micSlot: {
    width: sizes.composer.micSlot,
    height: sizes.composer.micSlot,
  },
  micControl: {
    minHeight: sizes.composer.micSlot,
    justifyContent: 'center',
  },
})

export const AccessoryBar = ({ barStyle, lift, micSlot, children }: AccessoryBarProps) => {
  useHazeClearance(lift + sizes.composer.accessoryBar)

  return (
    <Animated.View style={[styles.bar, barStyle]} pointerEvents="box-none">
      {micSlot ? (
        <View style={styles.micControl}>{micSlot}</View>
      ) : (
        <View
          style={styles.micSlot}
          pointerEvents="none"
          accessibilityElementsHidden
          importantForAccessibility="no-hide-descendants"
        />
      )}
      {children}
    </Animated.View>
  )
}

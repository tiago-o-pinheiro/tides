import { StyleSheet, View } from 'react-native'
import { LinearGradient } from 'expo-linear-gradient'
import Animated from 'react-native-reanimated'
import { radius } from '@tides/styleguide'
import { useTheme } from '../../hooks/use-theme'
import { Pressable } from '../pressable'
import { TabBarLabel } from '../tab-bar-label'
import { useTabBarSlide } from './hooks/use-tab-bar-slide'
import { stylesFor } from './styles'

export type TabBarItem = { key: string; label: string }

type TabBarProps = {
  items: readonly TabBarItem[]
  value: string
  onChange: (key: string) => void
  bottomPad: number
  veilHeight: number
  labelLineHeight: number
  accessibilityLabel: string
}

const VEIL_LOCATIONS = [0, 0.32, 0.45, 0.5] as const

export const TabBar = ({
  items,
  value,
  onChange,
  bottomPad,
  veilHeight,
  labelLineHeight,
  accessibilityLabel,
}: TabBarProps) => {
  const { colors, scheme } = useTheme()
  const styles = stylesFor(scheme)
  const { barStyle, handleSlotLayout, handleSelect } = useTabBarSlide({
    keys: items.map((item) => item.key),
    value,
    onChange,
  })

  return (
    <View style={[styles.root, { height: veilHeight }]} pointerEvents="box-none">
      <LinearGradient
        colors={colors.tabBar.veilStops}
        locations={VEIL_LOCATIONS}
        style={StyleSheet.absoluteFill}
        pointerEvents="none"
      />
      <View
        style={[styles.row, { paddingBottom: bottomPad }]}
        accessibilityRole="tablist"
        accessibilityLabel={accessibilityLabel}
      >
        <View style={styles.strip}>
          {items.map((item) => (
            <Pressable
              key={item.key}
              onPress={() => handleSelect(item.key)}
              onLayout={(event) => handleSlotLayout(item.key, event)}
              subtle
              washRadius={radius['2xl']}
              style={styles.slot}
              accessibilityRole="tab"
              accessibilityState={{ selected: value === item.key }}
              accessibilityLabel={item.label}
            >
              <TabBarLabel
                label={item.label}
                active={value === item.key}
                lineHeight={labelLineHeight}
              />
            </Pressable>
          ))}
          <Animated.View
            style={[styles.bar, barStyle]}
            pointerEvents="none"
            accessibilityElementsHidden
            importantForAccessibility="no-hide-descendants"
          />
        </View>
      </View>
    </View>
  )
}

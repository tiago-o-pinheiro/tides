import type { ReactNode } from 'react'
import { StyleSheet, View } from 'react-native'
import MaskedView from '@react-native-masked-view/masked-view'
import Animated, { LayoutAnimationConfig, type SharedValue } from 'react-native-reanimated'
import { LinearGradient } from 'expo-linear-gradient'
import { alpha } from '@tides/utils'
import { useTheme } from '../../hooks/use-theme'
import { buildEdgeStops } from './edge-stops'
import { useRestVeil } from './hooks/use-rest-veil'
import { useSchemeSwitchReset } from './hooks/use-scheme-switch-reset'

type ScrollEdgeMaskProps = {
  fadeStart: number
  fadeEnd: number
  scrollY: SharedValue<number>
  everyScheme?: boolean
  restUntil?: number
  children: ReactNode
}

export const ScrollEdgeMask = ({
  fadeStart,
  fadeEnd,
  scrollY,
  everyScheme = false,
  restUntil = 0,
  children,
}: ScrollEdgeMaskProps) => {
  const { colors, isLight, scheme } = useTheme()
  const restVeilStyle = useRestVeil(scrollY, restUntil)
  const hasSwitched = useSchemeSwitchReset(scheme, scrollY)
  const content = hasSwitched ? <LayoutAnimationConfig skipEntering>{children}</LayoutAnimationConfig> : children
  if (!isLight && !everyScheme) return <>{content}</>

  const maskInk = colors.background.base
  const { bandHeight, locations, alphas } = buildEdgeStops(fadeStart, fadeEnd)
  const gradientColors = alphas.map((value) => alpha(maskInk, value)) as [string, string, ...string[]]

  return (
    <MaskedView
      style={styles.fill}
      maskElement={
        <View style={StyleSheet.absoluteFill} pointerEvents="none">
          <LinearGradient
            colors={gradientColors}
            locations={locations}
            style={{ height: bandHeight }}
          />
          <View style={[styles.fill, { backgroundColor: maskInk }]} />
          <Animated.View style={[StyleSheet.absoluteFill, { backgroundColor: maskInk }, restVeilStyle]} />
        </View>
      }
    >
      {content}
    </MaskedView>
  )
}

const styles = StyleSheet.create({
  fill: {
    flex: 1,
  },
})

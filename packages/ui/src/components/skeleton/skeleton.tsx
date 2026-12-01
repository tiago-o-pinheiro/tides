import { Fragment, type ReactNode } from 'react'
import { View, type DimensionValue, type StyleProp, type ViewStyle } from 'react-native'
import Animated, { FadeOut } from 'react-native-reanimated'
import { LinearGradient } from 'expo-linear-gradient'
import { alpha } from '@tides/utils'
import { duration, easing, sizes } from '@tides/styleguide'
import { useBreath } from '../../hooks/use-breath'
import { useReduceMotion } from '../../hooks/use-reduce-motion'
import { useTheme } from '../../hooks/use-theme'
import { stylesFor } from './styles'

type SkeletonProps = {
  children: ReactNode
  breathing?: boolean
  accessibilityLabel?: string
  style?: StyleProp<ViewStyle>
}

export const Skeleton = ({ children, breathing = true, accessibilityLabel, style }: SkeletonProps) => {
  const reduceMotion = useReduceMotion()
  const breath = useBreath(breathing)
  const leaving = reduceMotion ? {} : { exiting: FadeOut.duration(duration.normal).easing(easing.exit) }
  const reading = accessibilityLabel
    ? {
        accessible: true,
        accessibilityRole: 'progressbar' as const,
        accessibilityLabel,
        accessibilityState: { busy: true },
        accessibilityElementsHidden: false,
        importantForAccessibility: 'yes' as const,
      }
    : {
        accessibilityElementsHidden: true,
        importantForAccessibility: 'no-hide-descendants' as const,
      }

  return (
    <Animated.View style={[breath, style]} {...leaving} {...reading}>
      {children}
    </Animated.View>
  )
}

type SkeletonLineProps = {
  lineHeight: number
  width: DimensionValue
}

export const SkeletonLine = ({ lineHeight, width }: SkeletonLineProps) => {
  const { scheme } = useTheme()
  const styles = stylesFor(scheme)
  const barHeight = Math.round(lineHeight * sizes.skeleton.barShare)

  return (
    <View style={[styles.slot, { height: lineHeight }]}>
      <View style={[styles.bar, { height: barHeight, width }]} />
    </View>
  )
}

type SkeletonTextProps = {
  lines: number
  lineHeight: number
}

const widthOfLine = (index: number, lines: number): DimensionValue => {
  if (index === lines - 1) return sizes.skeleton.lastLineWidth
  return sizes.skeleton.proseWidths[index % sizes.skeleton.proseWidths.length] as DimensionValue
}

export const SkeletonText = ({ lines, lineHeight }: SkeletonTextProps) => (
  <Fragment>
    {Array.from({ length: lines }, (_, index) => (
      <SkeletonLine key={index} lineHeight={lineHeight} width={widthOfLine(index, lines)} />
    ))}
  </Fragment>
)

type SkeletonBlockProps = {
  height: number
  fadeShare?: number
}

export const SkeletonBlock = ({ height, fadeShare }: SkeletonBlockProps) => {
  const { scheme, colors } = useTheme()
  const styles = stylesFor(scheme)
  if (fadeShare === undefined) return <View style={[styles.block, { height }]} />

  const fadeHeight = Math.round(height * fadeShare)
  return (
    <View style={{ height }}>
      <View style={[styles.block, { height: height - fadeHeight }]} />
      <LinearGradient
        colors={[colors.surface.card, alpha(colors.surface.card, 0)]}
        style={{ height: fadeHeight }}
      />
    </View>
  )
}

import { useCallback, useEffect, useMemo, useRef } from 'react'
import {
  type AccessibilityActionEvent,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  useWindowDimensions,
  View,
} from 'react-native'
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withTiming,
} from 'react-native-reanimated'
import { cappedFontScale, duration, easing, FONT_FAMILIES, sizes } from '@tides/styleguide'
import {
  useOnbTheme,
  type OnbMode,
} from '../../../../onboarding/components/onboarding.theme'
import { useWheelScroll } from './hooks/use-wheel-scroll'
import { useTheme } from '@tides/ui/theme'


const HAIRLINE_REST_OPACITY = 0.6
const HAIRLINE_ACTIVE_OPACITY = 1
const HAIRLINE_SETTLE_DELAY_MS = 300

export type DateWheelColumnVariant = 'compact' | 'fill'

type DateWheelColumnProps<T extends number> = {
  values: readonly T[]
  value: T
  onChange: (next: T) => void
  mode?: OnbMode
  width?: number
  formatter?: (value: T) => string
  accessibilityLabel?: string
  variant?: DateWheelColumnVariant
}

const atDist = <V,>(curve: readonly V[], dist: number, fallback: V): V =>
  curve[Math.min(dist, curve.length - 1)] ?? fallback

const opacityForDist = (variant: DateWheelColumnVariant, dist: number): number =>
  variant === 'fill'
    ? atDist(sizes.wheelRow.opacityByDist, dist, 0)
    : atDist(sizes.wheelRow.compactOpacityByDist, dist, 0)

const fontSizeForDist = (variant: DateWheelColumnVariant, dist: number): number =>
  variant === 'fill'
    ? atDist(sizes.wheelRow.fontSizeByDist, dist, 18)
    : atDist(sizes.wheelRow.compactFontSizeByDist, dist, 17)

const weightForDist = (variant: DateWheelColumnVariant, dist: number): '400' | '500' =>
  variant === 'fill' ? atDist(sizes.wheelRow.weightByDist, dist, '400') : '400'

export const DateWheelColumn = <T extends number>({
  values,
  value,
  onChange,
  mode = 'dark',
  width = 84,
  formatter,
  accessibilityLabel,
  variant = 'compact',
}: DateWheelColumnProps<T>) => {
  const { colors } = useTheme()
  const th = useOnbTheme(mode)
  const { fontScale } = useWindowDimensions()
  const fontScaleCeiling = sizes.wheelRow.fontScaleCeilingByVariant[variant]
  const baseRowHeight = sizes.wheelRow.baseHeightByVariant[variant]
  const rowHeight = Math.ceil(
    baseRowHeight * cappedFontScale(fontScale, fontScaleCeiling),
  )
  const visibleRows =
    rowHeight <= baseRowHeight * sizes.wheelRow.containerGrowthCap
      ? sizes.wheelRow.visibleRows
      : sizes.wheelRow.minVisibleRows
  const bandIndex = (visibleRows - 1) / 2

  const containerHeight = rowHeight * visibleRows
  const centreOffset = rowHeight * bandIndex

  const {
    listRef,
    idx,
    centerIdx,
    snapOffsets,
    handleScroll,
    handleScrollBeginDrag,
    handleScrollEndDrag,
    handleMomentumEnd,
    handleRowPress,
    stepBy,
  } = useWheelScroll({ values, value, itemHeight: rowHeight, onChange })

  const onAccessibilityAction = useCallback(
    (event: AccessibilityActionEvent) => {
      if (event.nativeEvent.actionName === 'increment') stepBy(1)
      else if (event.nativeEvent.actionName === 'decrement') stepBy(-1)
    },
    [stepBy],
  )

  const hairlineOpacity = useSharedValue(HAIRLINE_REST_OPACITY)
  const settleTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null)
  const isInteractingRef = useRef(false)

  useEffect(() => {
    return () => {
      if (settleTimerRef.current) clearTimeout(settleTimerRef.current)
    }
  }, [])

  const wakeHairline = useCallback(() => {
    if (settleTimerRef.current) {
      clearTimeout(settleTimerRef.current)
      settleTimerRef.current = null
    }
    if (!isInteractingRef.current) {
      isInteractingRef.current = true
      hairlineOpacity.value = withTiming(HAIRLINE_ACTIVE_OPACITY, {
        duration: duration.fast,
        easing: easing.gentle,
      })
    }
  }, [hairlineOpacity])

  const settleHairline = useCallback(() => {
    if (settleTimerRef.current) clearTimeout(settleTimerRef.current)
    settleTimerRef.current = setTimeout(() => {
      isInteractingRef.current = false
      hairlineOpacity.value = withTiming(HAIRLINE_REST_OPACITY, {
        duration: duration.gentle,
        easing: easing.gentle,
      })
    }, HAIRLINE_SETTLE_DELAY_MS)
  }, [hairlineOpacity])

  const onScroll = useCallback(
    (event: Parameters<typeof handleScroll>[0]) => {
      wakeHairline()
      handleScroll(event)
    },
    [handleScroll, wakeHairline],
  )

  const onScrollEndDrag = useCallback(
    (event: Parameters<typeof handleScrollEndDrag>[0]) => {
      const flung = handleScrollEndDrag(event)
      if (!flung) settleHairline()
    },
    [handleScrollEndDrag, settleHairline],
  )

  const onMomentumEnd = useCallback(
    (event: Parameters<typeof handleMomentumEnd>[0]) => {
      handleMomentumEnd(event)
      settleHairline()
    },
    [handleMomentumEnd, settleHairline],
  )

  const hairlineAnimatedStyle = useAnimatedStyle(() => ({
    opacity: hairlineOpacity.value,
  }))

  const initialOffset = useMemo(() => idx * rowHeight, [idx, rowHeight])

  // Android does not honour `contentOffset` on ScrollView, so the resting value
  // is scrolled into the band once on mount.
  useEffect(() => {
    if (idx === 0) return
    listRef.current?.scrollTo({ y: idx * rowHeight, animated: false })
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  return (
    <View
      style={[styles.container, { width, height: containerHeight }]}
      accessible
      accessibilityRole="adjustable"
      accessibilityLabel={accessibilityLabel}
      accessibilityValue={{
        text: formatter ? formatter(value) : String(value),
      }}
      accessibilityActions={[{ name: 'increment' }, { name: 'decrement' }]}
      onAccessibilityAction={onAccessibilityAction}
    >
      <ScrollView
        ref={listRef}
        showsVerticalScrollIndicator={false}
        snapToOffsets={snapOffsets}
        decelerationRate="fast"
        disableIntervalMomentum
        bounces={false}
        overScrollMode="never"
        contentContainerStyle={{ paddingTop: centreOffset, paddingBottom: centreOffset }}
        contentOffset={{ x: 0, y: initialOffset }}
        onScroll={onScroll}
        scrollEventThrottle={16}
        onScrollBeginDrag={handleScrollBeginDrag}
        onScrollEndDrag={onScrollEndDrag}
        onMomentumScrollEnd={onMomentumEnd}
      >
        {values.map((item, index) => {
          const isCentre = index === centerIdx
          const dist = Math.abs(index - centerIdx)
          const colour = isCentre
            ? th.ink
            : dist === 1
              ? th.inkSecondary
              : th.inkTertiary
          return (
            <Pressable
              key={String(item)}
              onPress={() => handleRowPress(index)}
              hitSlop={{ top: 2, bottom: 2 }}
              style={[styles.row, { height: rowHeight }]}
            >
              <Text
                numberOfLines={1}
                maxFontSizeMultiplier={fontScaleCeiling}
                style={[
                  styles.cell,
                  {
                    color: colour,
                    opacity: opacityForDist(variant, dist),
                    fontSize: fontSizeForDist(variant, dist),
                    fontWeight: weightForDist(variant, dist),
                    fontFamily: FONT_FAMILIES.primary,
                  },
                ]}
              >
                {formatter ? formatter(item) : String(item)}
              </Text>
            </Pressable>
          )
        })}
      </ScrollView>
      <Animated.View
        pointerEvents="none"
        style={[
          styles.band,
          hairlineAnimatedStyle,
          {
            top: centreOffset,
            height: rowHeight,
            borderTopColor: colors.sage.emph,
            borderBottomColor: colors.sage.emph,
          },
        ]}
      />
    </View>
  )
}

const styles = StyleSheet.create({
  container: {
    position: 'relative',
    overflow: 'hidden',
  },
  row: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  cell: {
    textAlign: 'center',
    fontVariant: ['tabular-nums'],
    includeFontPadding: false,
  },
  band: {
    position: 'absolute',
    left: 0,
    right: 0,
    borderTopWidth: 1,
    borderBottomWidth: 1,
  },
})

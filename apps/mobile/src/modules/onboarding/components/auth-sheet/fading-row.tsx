import { useCallback, type ReactNode } from 'react'
import { type LayoutChangeEvent } from 'react-native'
import Animated, {
  useAnimatedStyle,
  useSharedValue,
} from 'react-native-reanimated'
import { type ReadingFadeGeometry } from '../../../../common/components/popup-scaffold/popup-scaffold.types'
import { useFocusWithin } from './hooks/use-focus-within'
import { rowFalloffOpacity } from './lib/row-falloff'

type FadingRowProps = {
  geometry: ReadingFadeGeometry
  bandLineHeight: number
  onFocusedWithin: (row: { top: number; height: number }) => void
  children: ReactNode
}

export const FadingRow = ({
  geometry,
  bandLineHeight,
  onFocusedWithin,
  children,
}: FadingRowProps) => {
  const { scrollY, viewport, content } = geometry
  const rowTop = useSharedValue(0)
  const rowHeight = useSharedValue(0)
  const { rowRef, isFocused } = useFocusWithin({
    onFocused: () => {
      onFocusedWithin({ top: rowTop.value, height: rowHeight.value })
    },
  })

  const handleLayout = useCallback(
    (event: LayoutChangeEvent) => {
      rowTop.value = event.nativeEvent.layout.y
      rowHeight.value = event.nativeEvent.layout.height
    },
    [rowTop, rowHeight],
  )

  const fadeStyle = useAnimatedStyle(() => ({
    opacity:
      isFocused.value === 1
        ? 1
        : rowFalloffOpacity({
            rowTop: rowTop.value,
            rowHeight: rowHeight.value,
            bandLineHeight,
            scrollY: scrollY.value,
            viewport: viewport.value,
            content: content.value,
          }),
  }))

  return (
    <Animated.View ref={rowRef} onLayout={handleLayout} style={fadeStyle}>
      {children}
    </Animated.View>
  )
}

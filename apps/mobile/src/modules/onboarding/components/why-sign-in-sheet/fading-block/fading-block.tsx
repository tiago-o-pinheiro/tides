import { useCallback, type ReactNode } from 'react'
import { type LayoutChangeEvent } from 'react-native'
import Animated, {
  useAnimatedStyle,
  useSharedValue,
} from 'react-native-reanimated'
import { sizes } from '@tides/styleguide'
import { readingLineOpacity } from '../../../../../common/components/popup-scaffold/lib/reading-line-opacity'
import { type ReadingFadeGeometry } from '../../../../../common/components/popup-scaffold/popup-scaffold.types'

const BAND = sizes.readingFade.sheet

type FadingBlockProps = {
  geometry: ReadingFadeGeometry
  bandLineHeight: number
  offsetY: number
  children: ReactNode
}

export const FadingBlock = ({
  geometry,
  bandLineHeight,
  offsetY,
  children,
}: FadingBlockProps) => {
  const { scrollY, viewport, content, gate, bodyOffsetY } = geometry
  const top = useSharedValue(0)
  const height = useSharedValue(0)

  const handleLayout = useCallback(
    (event: LayoutChangeEvent) => {
      top.value = event.nativeEvent.layout.y
      height.value = event.nativeEvent.layout.height
    },
    [top, height],
  )

  const fadeStyle = useAnimatedStyle(() => ({
    opacity: readingLineOpacity({
      lineTop: offsetY + top.value,
      lineHeight: height.value,
      bandLineHeight,
      bodyOffsetY: bodyOffsetY.value,
      scrollY: scrollY.value,
      viewport: viewport.value,
      content: content.value,
      gate: gate.value,
      bandLinesTop: BAND.bandLinesTop,
      bandLinesBottom: BAND.bandLinesBottom,
    }),
  }))

  return (
    <Animated.View onLayout={handleLayout} style={fadeStyle}>
      {children}
    </Animated.View>
  )
}

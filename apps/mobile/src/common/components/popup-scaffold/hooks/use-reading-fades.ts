import { useCallback, useMemo, useState } from 'react'
import {
  type LayoutChangeEvent,
  type NativeSyntheticEvent,
  type TextLayoutEventData,
} from 'react-native'
import {
  useAnimatedReaction,
  useAnimatedScrollHandler,
  useDerivedValue,
  useSharedValue,
  withTiming,
  type SharedValue,
} from 'react-native-reanimated'
import { duration, easing } from '@tides/styleguide'
import {
  type ReadingFadeGeometry,
  type ReadingLine,
} from '../popup-scaffold.types'

const EPSILON = 1
const TRAILING_WHITESPACE = /\s+$/

type UseReadingFadesArgs = {
  atTop: SharedValue<boolean>
  reduceMotion: boolean
}

const isSameMeasurement = (
  current: readonly ReadingLine[],
  next: readonly ReadingLine[],
): boolean =>
  current.length === next.length &&
  current.every(
    (line, index) =>
      line.text === next[index]?.text &&
      line.top === next[index]?.top &&
      line.height === next[index]?.height,
  )

export const useReadingFades = ({ atTop, reduceMotion }: UseReadingFadesArgs) => {
  const [viewportHeight, setViewportHeight] = useState(0)
  const [contentHeight, setContentHeight] = useState(0)
  const [lines, setLines] = useState<readonly ReadingLine[]>([])

  const viewport = useSharedValue(0)
  const content = useSharedValue(0)
  const scrollY = useSharedValue(0)
  const scrollableGate = useSharedValue(0)
  const bodyOffsetY = useSharedValue(0)

  const handleLayout = useCallback(
    (event: LayoutChangeEvent) => {
      const { height } = event.nativeEvent.layout
      viewport.value = height
      setViewportHeight(height)
    },
    [viewport],
  )

  const handleContentSizeChange = useCallback(
    (_width: number, height: number) => {
      content.value = height
      setContentHeight(height)
    },
    [content],
  )

  const handleBodyLayout = useCallback(
    (event: LayoutChangeEvent) => {
      bodyOffsetY.value = event.nativeEvent.layout.y
    },
    [bodyOffsetY],
  )

  const handleTextLayout = useCallback(
    (event: NativeSyntheticEvent<TextLayoutEventData>) => {
      const measured = event.nativeEvent.lines.map((line) => ({
        text: line.text.replace(TRAILING_WHITESPACE, ''),
        top: line.y,
        height: line.height,
      }))
      setLines((current) =>
        isSameMeasurement(current, measured) ? current : measured,
      )
    },
    [],
  )

  const scrollHandler = useAnimatedScrollHandler((event) => {
    scrollY.value = event.contentOffset.y
    atTop.value = event.contentOffset.y <= EPSILON
  })

  const scrollable = contentHeight > viewportHeight + EPSILON

  const scrollableNow = useDerivedValue(
    () => content.value > viewport.value + EPSILON,
  )

  useAnimatedReaction(
    () => scrollableNow.value,
    (isScrollable, previous) => {
      if (isScrollable === previous) return
      scrollableGate.value =
        isScrollable && !reduceMotion
          ? withTiming(1, { duration: duration.normal, easing: easing.gentle })
          : Number(isScrollable)
    },
  )

  const geometry: ReadingFadeGeometry = useMemo(
    () => ({
      scrollY,
      viewport,
      content,
      gate: scrollableGate,
      bodyOffsetY,
    }),
    [scrollY, viewport, content, scrollableGate, bodyOffsetY],
  )

  return {
    scrollable,
    lines,
    bandLineHeight: lines[0]?.height ?? 0,
    geometry,
    handleLayout,
    handleContentSizeChange,
    handleBodyLayout,
    handleTextLayout,
    scrollHandler,
  } as const
}

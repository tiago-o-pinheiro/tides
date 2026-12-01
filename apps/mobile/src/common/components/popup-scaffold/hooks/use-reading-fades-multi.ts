import { useCallback, useMemo, useRef, useState } from 'react'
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

export type ReadingBlockLine = ReadingLine & { blockId: string }

type LinesByBlock = Readonly<Record<string, readonly ReadingLine[]>>
type OffsetByBlock = Readonly<Record<string, number>>

type UseReadingFadesMultiArgs = {
  atTop: SharedValue<boolean>
  reduceMotion: boolean
  bandBlockId: string
}

const isSameMeasurement = (
  current: readonly ReadingLine[] | undefined,
  next: readonly ReadingLine[],
): boolean =>
  current !== undefined &&
  current.length === next.length &&
  current.every(
    (line, index) =>
      line.text === next[index]?.text &&
      line.top === next[index]?.top &&
      line.height === next[index]?.height,
  )

export const useReadingFadesMulti = ({
  atTop,
  reduceMotion,
  bandBlockId,
}: UseReadingFadesMultiArgs) => {
  const [viewportHeight, setViewportHeight] = useState(0)
  const [contentHeight, setContentHeight] = useState(0)
  const [linesByBlock, setLinesByBlock] = useState<LinesByBlock>({})
  const [offsetByBlock, setOffsetByBlock] = useState<OffsetByBlock>({})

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

  const blockLayoutHandlers = useRef(
    new Map<string, (event: LayoutChangeEvent) => void>(),
  )
  const textLayoutHandlers = useRef(
    new Map<string, (event: NativeSyntheticEvent<TextLayoutEventData>) => void>(),
  )

  const handleBlockLayout = useCallback((blockId: string) => {
    const cached = blockLayoutHandlers.current.get(blockId)
    if (cached) return cached
    const handler = (event: LayoutChangeEvent): void => {
      const { y } = event.nativeEvent.layout
      setOffsetByBlock((current) =>
        current[blockId] === y ? current : { ...current, [blockId]: y },
      )
    }
    blockLayoutHandlers.current.set(blockId, handler)
    return handler
  }, [])

  const handleTextLayout = useCallback((blockId: string) => {
    const cached = textLayoutHandlers.current.get(blockId)
    if (cached) return cached
    const handler = (
      event: NativeSyntheticEvent<TextLayoutEventData>,
    ): void => {
      const measured = event.nativeEvent.lines.map((line) => ({
        text: line.text.replace(TRAILING_WHITESPACE, ''),
        top: line.y,
        height: line.height,
      }))
      setLinesByBlock((current) =>
        isSameMeasurement(current[blockId], measured)
          ? current
          : { ...current, [blockId]: measured },
      )
    }
    textLayoutHandlers.current.set(blockId, handler)
    return handler
  }, [])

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

  const lines = useMemo<readonly ReadingBlockLine[]>(() => {
    const flattened: ReadingBlockLine[] = []
    for (const [blockId, blockLines] of Object.entries(linesByBlock)) {
      const offset = offsetByBlock[blockId]
      if (offset === undefined) continue
      for (const line of blockLines) {
        flattened.push({ ...line, blockId, top: offset + line.top })
      }
    }
    return flattened.sort((a, b) => a.top - b.top)
  }, [linesByBlock, offsetByBlock])

  const measuredBlockCount = Object.keys(linesByBlock).length

  return {
    scrollable,
    lines,
    measuredBlockCount,
    bandLineHeight: linesByBlock[bandBlockId]?.[0]?.height ?? 0,
    geometry,
    handleLayout,
    handleContentSizeChange,
    handleBodyLayout,
    handleBlockLayout,
    handleTextLayout,
    scrollHandler,
  } as const
}

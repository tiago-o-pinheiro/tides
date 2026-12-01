import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import {
  type NativeScrollEvent,
  type NativeSyntheticEvent,
  type ScrollView,
} from 'react-native'
import { computeFlingTargetIdx, computeStepTargetIdx, isFling } from './fling'


type Options<T extends number> = {
  values: readonly T[]
  value: T
  itemHeight: number
  onChange: (next: T) => void
}

export const useWheelScroll = <T extends number>({
  values,
  value,
  itemHeight,
  onChange,
}: Options<T>) => {
  const listRef = useRef<ScrollView>(null)
  const idx = Math.max(0, values.indexOf(value))
  const lastEmittedIdx = useRef(idx)
  const [centerIdx, setCenterIdx] = useState(idx)
  const dragStartOffset = useRef(0)
  const dragStartIdx = useRef(idx)

  useEffect(() => {
    if (lastEmittedIdx.current === idx) return
    lastEmittedIdx.current = idx
    setCenterIdx(idx)
    listRef.current?.scrollTo({
      y: idx * itemHeight,
      animated: false,
    })
  }, [idx, itemHeight])

  const handleScroll = useCallback(
    (event: NativeSyntheticEvent<NativeScrollEvent>) => {
      const offset = event.nativeEvent.contentOffset.y
      const next = Math.round(offset / itemHeight)
      const clamped = Math.max(0, Math.min(values.length - 1, next))
      setCenterIdx((prev) => (prev === clamped ? prev : clamped))
    },
    [itemHeight, values.length],
  )

  const handleScrollBeginDrag = useCallback(
    (event: NativeSyntheticEvent<NativeScrollEvent>) => {
      const offset = event.nativeEvent.contentOffset.y
      dragStartOffset.current = offset
      dragStartIdx.current = Math.round(offset / itemHeight)
    },
    [itemHeight],
  )

  const handleScrollEndDrag = useCallback(
    (event: NativeSyntheticEvent<NativeScrollEvent>): boolean => {
      const velocityY = event.nativeEvent.velocity?.y ?? 0
      if (!isFling(velocityY)) return false
      const offset = event.nativeEvent.contentOffset.y
      const offsetDelta = offset - dragStartOffset.current
      const direction =
        offsetDelta !== 0 ? Math.sign(offsetDelta) : Math.sign(velocityY)
      const directionalVelocity = direction * Math.abs(velocityY)
      const targetIdx = computeFlingTargetIdx({
        directionalVelocity,
        dragStartIdx: dragStartIdx.current,
        length: values.length,
      })
      listRef.current?.scrollTo({ y: targetIdx * itemHeight, animated: true })
      return true
    },
    [itemHeight, values.length],
  )

  const handleMomentumEnd = useCallback(
    (event: NativeSyntheticEvent<NativeScrollEvent>) => {
      const offset = event.nativeEvent.contentOffset.y
      const next = Math.round(offset / itemHeight)
      const clamped = Math.max(0, Math.min(values.length - 1, next))
      const candidate = values[clamped]
      if (candidate === undefined) return
      setCenterIdx((prev) => (prev === clamped ? prev : clamped))
      listRef.current?.scrollTo({
        y: clamped * itemHeight,
        animated: false,
      })
      if (clamped === lastEmittedIdx.current) return
      lastEmittedIdx.current = clamped
      onChange(candidate)
    },
    [itemHeight, onChange, values],
  )

  const snapOffsets = useMemo(
    () => values.map((_, i) => i * itemHeight),
    [itemHeight, values.length],
  )

  const handleRowPress = useCallback(
    (index: number) => {
      listRef.current?.scrollTo({
        y: index * itemHeight,
        animated: true,
      })
    },
    [itemHeight],
  )

  const stepBy = useCallback(
    (delta: number) => {
      const current = lastEmittedIdx.current
      const target = computeStepTargetIdx(current, delta, values.length)
      if (target === current) return
      const candidate = values[target]
      if (candidate === undefined) return
      lastEmittedIdx.current = target
      setCenterIdx(target)
      listRef.current?.scrollTo({ y: target * itemHeight, animated: true })
      onChange(candidate)
    },
    [itemHeight, onChange, values],
  )

  return {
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
  } as const
}

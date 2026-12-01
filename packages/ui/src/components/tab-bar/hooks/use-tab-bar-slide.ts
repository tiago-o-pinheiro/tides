import { useCallback, useEffect, useRef, useState } from 'react'
import { type LayoutChangeEvent } from 'react-native'
import { useAnimatedStyle, useSharedValue, withTiming } from 'react-native-reanimated'
import { duration, easing, layout } from '@tides/styleguide'
import { useReduceMotion } from '../../../hooks/use-reduce-motion'

type SlotFrame = { x: number; width: number }

type UseTabBarSlideOptions = {
  keys: readonly string[]
  value: string
  onChange: (key: string) => void
}

const barTargetFor = (frame: SlotFrame): number =>
  frame.x + frame.width / 2 - layout.tabBar.barWidth / 2

export const useTabBarSlide = ({ keys, value, onChange }: UseTabBarSlideOptions) => {
  const reduceMotion = useReduceMotion()
  const [frames, setFrames] = useState<Readonly<Record<string, SlotFrame>>>({})
  const translateX = useSharedValue(0)
  const visible = useSharedValue(0)
  const settledValue = useRef<string | null>(null)

  const activeFrame = frames[value]
  const allMeasured = keys.every((key) => frames[key] !== undefined)
  const target = allMeasured && activeFrame ? barTargetFor(activeFrame) : null

  useEffect(() => {
    if (target === null) return
    const valueChanged = settledValue.current !== null && settledValue.current !== value
    settledValue.current = value
    if (valueChanged && !reduceMotion) {
      translateX.value = withTiming(target, { duration: duration.tabBar, easing: easing.silk })
      return
    }
    translateX.value = target
    visible.value = 1
  }, [target, value, reduceMotion, translateX, visible])

  const barStyle = useAnimatedStyle(() => ({
    opacity: visible.value,
    transform: [{ translateX: translateX.value }],
  }))

  const handleSlotLayout = useCallback((key: string, event: LayoutChangeEvent) => {
    const { x, width } = event.nativeEvent.layout
    setFrames((current) => {
      const previous = current[key]
      if (previous && previous.x === x && previous.width === width) return current
      return { ...current, [key]: { x, width } }
    })
  }, [])

  const handleSelect = useCallback((key: string) => onChange(key), [onChange])

  return { barStyle, handleSlotLayout, handleSelect } as const
}

import { useState } from 'react'
import { runOnJS, useAnimatedReaction } from 'react-native-reanimated'
import { type ReadingFadeGeometry } from '../../popup-scaffold.types'

export const useReadingEndReached = (
  geometry: ReadingFadeGeometry,
  lineHeight: number,
): boolean => {
  const [endReached, setEndReached] = useState(false)
  const { scrollY, viewport, content } = geometry

  useAnimatedReaction(
    () =>
      viewport.value > 0 &&
      content.value > 0 &&
      content.value - scrollY.value - viewport.value <= lineHeight,
    (isAtEnd) => {
      if (isAtEnd) runOnJS(setEndReached)(true)
    },
    [lineHeight],
  )

  return endReached
}

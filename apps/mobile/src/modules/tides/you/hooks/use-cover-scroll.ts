import { useState } from 'react'
import { type NativeScrollEvent, type NativeSyntheticEvent } from 'react-native'
import { useScrollOffset } from './use-scroll-offset'

export const useCoverScroll = (restUntil: number) => {
  const { scrollY, handleScroll: trackOffset } = useScrollOffset()
  const [isOverCover, setIsOverCover] = useState(true)

  const handleScroll = (event: NativeSyntheticEvent<NativeScrollEvent>): void => {
    trackOffset(event)
    setIsOverCover(event.nativeEvent.contentOffset.y < restUntil)
  }

  return { scrollY, handleScroll, isOverCover } as const
}

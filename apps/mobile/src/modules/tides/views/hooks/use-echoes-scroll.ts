import { type NativeScrollEvent, type NativeSyntheticEvent } from 'react-native'
import { useSharedValue, type SharedValue } from 'react-native-reanimated'
import { useSafeAreaInsets } from 'react-native-safe-area-context'
import { type TimeOfDay } from '@tides/astro'
import { useTimeOfDayRefresh } from '../../../../core/app/hooks/use-time-of-day-refresh'

export type UseEchoesScrollResult = {
  scrollY: SharedValue<number>
  timeOfDay: TimeOfDay
  handleScroll: (event: NativeSyntheticEvent<NativeScrollEvent>) => void
  insetTop: number
}

export const useEchoesScroll = (): UseEchoesScrollResult => {
  const insets = useSafeAreaInsets()
  const timeOfDay = useTimeOfDayRefresh()
  const scrollY = useSharedValue(0)

  const handleScroll = (event: NativeSyntheticEvent<NativeScrollEvent>): void => {
    scrollY.value = event.nativeEvent.contentOffset.y
  }

  return { scrollY, timeOfDay, handleScroll, insetTop: insets.top }
}

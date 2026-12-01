import { useMemo } from 'react'
import { useWindowDimensions } from 'react-native'
import { useSafeAreaInsets } from 'react-native-safe-area-context'
import { sheetClamp, type SheetClamp } from '../lib/sheet-clamp'

export const useSheetClamp = (): SheetClamp => {
  const { height: windowHeight } = useWindowDimensions()
  const insets = useSafeAreaInsets()

  return useMemo(
    () => sheetClamp({ windowHeight, insetTop: insets.top }),
    [windowHeight, insets.top],
  )
}

import { useCallback, useState } from 'react'
import { type LayoutChangeEvent } from 'react-native'
import { resolveFooterReserve } from '../lib/resolve-footer-reserve'

export const useFooterReserve = (keyboardLift = 0) => {
  const [measuredFooterHeight, setMeasuredFooterHeight] = useState(0)

  const onFooterLayout = useCallback((event: LayoutChangeEvent) => {
    const { height } = event.nativeEvent.layout
    setMeasuredFooterHeight((current) => (current === height ? current : height))
  }, [])

  return {
    footerReserve: resolveFooterReserve(measuredFooterHeight, keyboardLift),
    onFooterLayout,
  } as const
}

import { useCallback, useState } from 'react'
import type { LayoutChangeEvent } from 'react-native'
import { sizes, spacing } from '@tides/styleguide'

export const useClosingReserve = (insetsBottom: number) => {
  const [measuredFooterHeight, setMeasuredFooterHeight] = useState(0)

  const onFooterLayout = useCallback((event: LayoutChangeEvent) => {
    const height = event.nativeEvent.layout.height
    setMeasuredFooterHeight((current) => (current === height ? current : height))
  }, [])

  const footerReserve = Math.max(
    sizes.questions.footerReserveClosing,
    measuredFooterHeight + insetsBottom + spacing[7] + spacing[8],
  )

  return { footerReserve, onFooterLayout } as const
}

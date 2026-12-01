import { useCallback, useState } from 'react'
import { type LayoutChangeEvent } from 'react-native'
import { sizes } from '@tides/styleguide'
import { useHazeClearance } from '../../../common/components'

export const useFooterHazeClearance = (lift: number) => {
  const [measuredHeight, setMeasuredHeight] = useState<number | null>(null)

  const onFooterLayout = useCallback((event: LayoutChangeEvent) => {
    const { height } = event.nativeEvent.layout
    setMeasuredHeight((previous) => (previous === height ? previous : height))
  }, [])

  useHazeClearance(
    measuredHeight === null ? null : lift + measuredHeight - sizes.onboardingFooterFalloff,
  )

  return onFooterLayout
}

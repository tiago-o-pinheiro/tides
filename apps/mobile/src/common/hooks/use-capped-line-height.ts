import { Platform, useWindowDimensions } from 'react-native'
import { cappedLineHeight, scalesLineHeightRaw } from '@tides/styleguide'

export const useCappedLineHeight = (lineHeight: number, ceiling: number): number => {
  const { fontScale } = useWindowDimensions()
  return cappedLineHeight(lineHeight, fontScale, ceiling, scalesLineHeightRaw(Platform.OS))
}

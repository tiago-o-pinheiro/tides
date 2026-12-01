import { PixelRatio, Platform, useWindowDimensions } from 'react-native'
import { cappedLineHeight, renderedLineHeightScale, scalesLineHeightRaw } from '@tides/styleguide'

type GridLineHeight = {
  lineHeight: number
  rowHeight: number | null
}

export const useGridLineHeight = (baseLineHeight: number, ceiling: number): GridLineHeight => {
  const { fontScale } = useWindowDimensions()
  const lineHeight = cappedLineHeight(baseLineHeight, fontScale, ceiling, scalesLineHeightRaw(Platform.OS))
  if (Platform.OS !== 'ios') return { lineHeight, rowHeight: null }

  const iosMultipliesLineHeightBy = renderedLineHeightScale(Platform.OS, fontScale, ceiling)
  const rowHeight = PixelRatio.roundToNearestPixel(lineHeight * iosMultipliesLineHeightBy)
  return { lineHeight: rowHeight / iosMultipliesLineHeightBy, rowHeight }
}

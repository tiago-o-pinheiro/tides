import { Platform, useWindowDimensions } from 'react-native'
import { cappedLineHeight, scalesLineHeightRaw, sizes, typography } from '@tides/styleguide'

export const useRowLineHeights = () => {
  const { fontScale } = useWindowDimensions()
  const scalesRaw = scalesLineHeightRaw(Platform.OS)
  return {
    labelLineHeight: cappedLineHeight(
      typography.body.lineHeight,
      fontScale,
      sizes.fontScaleCeiling.title,
      scalesRaw,
    ),
    titleLineHeight: cappedLineHeight(
      typography.title4.lineHeight,
      fontScale,
      sizes.fontScaleCeiling.title,
      scalesRaw,
    ),
    subLineHeight: cappedLineHeight(
      typography.label.lineHeight,
      fontScale,
      sizes.fontScaleCeiling.body,
      scalesRaw,
    ),
    dateLineHeight: cappedLineHeight(
      typography.eyebrowDate.lineHeight,
      fontScale,
      sizes.fontScaleCeiling.eyebrow,
      scalesRaw,
    ),
  } as const
}

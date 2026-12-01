import { useWindowDimensions } from 'react-native'
import { useSafeAreaInsets } from 'react-native-safe-area-context'
import {
  POPUP_READING_MIN,
  popupGapUnit,
  popupOrbSize,
  popupTitleBind,
  popupTitleBlock,
  popupTitleGap,
  popupTopPad,
} from '../lib/popup-orb-size'

export const usePopupViewportHeight = (): number => {
  const { height } = useWindowDimensions()
  const insets = useSafeAreaInsets()
  return height - insets.top - insets.bottom
}

export const usePopupGapUnit = (): number =>
  popupGapUnit(usePopupViewportHeight())

type PopupOrbSize = {
  orbSize: number
  topPad: number
  gapUnit: number
  readingMin: number
  titleGap: number
  titleBind: number
}

export const usePopupOrbSize = (
  identityEstimate: number,
  hasTitle: boolean,
): PopupOrbSize => {
  const viewportHeight = usePopupViewportHeight()
  const titleBlock = hasTitle ? popupTitleBlock(viewportHeight) : 0
  return {
    orbSize: popupOrbSize(viewportHeight, identityEstimate + titleBlock),
    topPad: popupTopPad(viewportHeight),
    gapUnit: popupGapUnit(viewportHeight),
    readingMin: POPUP_READING_MIN,
    titleGap: popupTitleGap(viewportHeight),
    titleBind: popupTitleBind(viewportHeight),
  }
}

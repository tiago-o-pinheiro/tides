import { Platform } from 'react-native'
import { sizes, spacing } from '@tides/styleguide'

export const keyboardTopOf = (keyboardHeight: number, bottomInset: number): number =>
  Platform.OS === 'android' ? keyboardHeight + bottomInset : keyboardHeight
export const FOOTER_PADDING_TOP = spacing[5]
export const FACE_TEXT_FONT_SCALE_CEILING = sizes.fontScaleCeiling.display

export const CHROME_TOP =
  spacing[3] + sizes.settings.grabber.barHeight + spacing[3] + spacing[2]

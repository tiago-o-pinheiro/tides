import { type ViewStyle } from 'react-native'
import { radius, sizes } from '@tides/styleguide'

export const buttonShell: ViewStyle = {
  minHeight: sizes.button.height.standard,
  paddingVertical: sizes.button.pillPaddingVertical,
  paddingHorizontal: sizes.button.pillPaddingHorizontal,
  borderRadius: radius.xl,
  alignItems: 'center',
  justifyContent: 'center',
}

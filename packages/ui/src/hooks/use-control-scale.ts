import { useWindowDimensions } from 'react-native'
import { sizes } from '@tides/styleguide'

export const useControlScale = () => {
  const { fontScale } = useWindowDimensions()
  const { slope, cap } = sizes.control.scale
  return Math.min(1 + (fontScale - 1) * slope, cap)
}

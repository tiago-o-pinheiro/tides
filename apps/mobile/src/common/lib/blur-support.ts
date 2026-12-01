import { Platform } from 'react-native'

export const supportsDimezisBlur =
  Platform.OS === 'ios' ||
  (Platform.OS === 'android' && Number(Platform.Version) >= 31)

export const blurExperimentalProps = supportsDimezisBlur
  ? ({ experimentalBlurMethod: 'dimezisBlurView' as const })
  : ({} as const)

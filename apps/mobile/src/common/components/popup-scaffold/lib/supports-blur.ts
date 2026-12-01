import { Platform } from 'react-native'

export const supportsBlurView =
  Platform.OS === 'ios' ||
  (Platform.OS === 'android' && Number(Platform.Version) >= 31)

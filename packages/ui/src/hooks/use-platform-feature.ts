import { Platform } from 'react-native'
import { isPlatformFeatureAvailable, type PlatformFeatureName } from '@tides/models'

export const usePlatformFeature = (feature: PlatformFeatureName): boolean =>
  isPlatformFeatureAvailable(feature, Platform.OS)

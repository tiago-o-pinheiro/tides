import Constants from 'expo-constants'
import { Platform } from 'react-native'
import { buildCapabilityHeaders } from '@tides/models'

export const readCapabilityHeaders = (): Record<string, string> =>
  buildCapabilityHeaders(Platform.OS, Constants.expoConfig?.version ?? 'unknown')

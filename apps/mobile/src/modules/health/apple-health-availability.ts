import { Platform } from 'react-native'
import { isPlatformFeatureAvailable } from '@tides/models'
import { isHealthDataAvailable } from './healthkit-adapter'

export const MIN_IOS_MAJOR_FOR_STATE_OF_MIND = 18

const majorVersionOf = (version: string | number): number => {
  const major = Number.parseInt(String(version), 10)
  return Number.isNaN(major) ? 0 : major
}

export const isAppleHealthSupportedOn = (platform: string, osVersion: string | number): boolean =>
  isPlatformFeatureAvailable('appleHealth', platform) &&
  majorVersionOf(osVersion) >= MIN_IOS_MAJOR_FOR_STATE_OF_MIND

export const isAppleHealthSupportedHere = (): boolean =>
  isAppleHealthSupportedOn(Platform.OS, Platform.Version)

export const isAppleHealthAvailable = async (): Promise<boolean> => {
  if (!isAppleHealthSupportedHere()) return false
  try {
    return await isHealthDataAvailable()
  } catch {
    return false
  }
}

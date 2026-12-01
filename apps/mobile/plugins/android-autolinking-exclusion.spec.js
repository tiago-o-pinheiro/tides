import { describe, expect, it } from 'vitest'
import packageJson from '../package.json'
import reactNativeConfig from '../react-native.config'

const IOS_ONLY_NATIVE_PACKAGES = [
  'react-native-nitro-modules',
  '@kingstinct/react-native-healthkit',
  '@react-native-healthkit/core',
]

describe('[android autolinking exclusion]', () => {
  it('Given the iOS-only HealthKit stack, should exclude every package from Expo Android autolinking', () => {
    expect(packageJson.expo.autolinking.android.exclude).toEqual(
      expect.arrayContaining(IOS_ONLY_NATIVE_PACKAGES),
    )
  })

  it('Given the iOS-only HealthKit stack, should also null the Android platform for the community autolinker', () => {
    IOS_ONLY_NATIVE_PACKAGES.forEach((name) => {
      expect(reactNativeConfig.dependencies[name]).toEqual({ platforms: { android: null } })
    })
  })

  it('Given the native versions, should pin them exactly', () => {
    expect(packageJson.dependencies['@kingstinct/react-native-healthkit']).toMatch(/^\d+\.\d+\.\d+$/)
    expect(packageJson.dependencies['react-native-nitro-modules']).toMatch(/^\d+\.\d+\.\d+$/)
  })
})

export type SupportedPlatform = 'android' | 'ios'

/**
 * Which feature exists on which platform. The matrix is fixed at build time and only
 * at build time: it is never read from the server, from remote config or from an
 * over-the-air update. A platform gains a feature only through a store build that
 * Apple or Google reviews, with the feature named in the review notes. Anything that
 * could switch a reviewed build's features afterwards is a hidden feature under App
 * Store Guideline 2.3.1.
 */
export const PLATFORM_FEATURES = Object.freeze({
  astrology: Object.freeze(['android'] as const),
  dreams: Object.freeze(['android', 'ios'] as const),
  essays: Object.freeze(['android', 'ios'] as const),
  appleHealth: Object.freeze(['ios'] as const),
} satisfies Record<string, readonly SupportedPlatform[]>)

export type PlatformFeatureName = keyof typeof PLATFORM_FEATURES

export const PLATFORM_FEATURE_NAMES = Object.freeze(
  Object.keys(PLATFORM_FEATURES) as PlatformFeatureName[],
)

export const isPlatformFeatureAvailable = (
  feature: PlatformFeatureName,
  platform: string,
): boolean => (PLATFORM_FEATURES[feature] as readonly string[]).includes(platform)

export const CAPABILITY_HEADERS = Object.freeze({
  features: 'X-Tides-Features',
  platform: 'X-Tides-Platform',
  appVersion: 'X-Tides-App-Version',
})

export const CAPABILITY_HEADER_MAX_LENGTH = 256

export const buildCapabilityHeaders = (
  platform: string,
  appVersion: string,
): Record<string, string> => ({
  [CAPABILITY_HEADERS.features]: PLATFORM_FEATURE_NAMES.filter((feature) =>
    isPlatformFeatureAvailable(feature, platform),
  ).join(','),
  [CAPABILITY_HEADERS.platform]: platform,
  [CAPABILITY_HEADERS.appVersion]: appVersion,
})

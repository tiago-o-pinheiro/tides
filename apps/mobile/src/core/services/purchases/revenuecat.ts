import { Platform } from 'react-native'
import * as Sentry from '@sentry/react-native'
import Purchases, {
  INTRO_ELIGIBILITY_STATUS,
  LOG_LEVEL,
  type CustomerInfo,
  type CustomerInfoUpdateListener,
  type PurchasesOffering,
  type PurchasesPackage,
} from 'react-native-purchases'

export const REVENUECAT_ENTITLEMENT = 'tides_plus'
export const REVENUECAT_OFFERING = 'default'

type ConfigureState = 'pending' | 'ready' | 'unavailable'

export type RevenueCatUnavailableReason = 'missing-key' | 'configure-failed'

type OfferingsFailureReason = 'fetch-failed' | 'offering-not-found'

let configureState: ConfigureState = 'pending'
let configuredAppUserId: string | null = null
let unavailableReason: RevenueCatUnavailableReason | null = null
let hasReportedMissingApiKey = false
let hasReportedConfigureFailure = false
const reportedOfferingsFailures = new Set<OfferingsFailureReason>()

const apiKeyEnvVarName = (): string =>
  Platform.OS === 'ios'
    ? 'EXPO_PUBLIC_REVENUECAT_IOS'
    : 'EXPO_PUBLIC_REVENUECAT_ANDROID'

const resolveApiKey = (): string | null => {
  const key =
    Platform.OS === 'ios'
      ? process.env.EXPO_PUBLIC_REVENUECAT_IOS
      : process.env.EXPO_PUBLIC_REVENUECAT_ANDROID
  return typeof key === 'string' && key.length > 0 ? key : null
}

const reportMissingApiKey = (): void => {
  if (hasReportedMissingApiKey) return
  hasReportedMissingApiKey = true

  const envVarName = apiKeyEnvVarName()
  Sentry.captureMessage('RevenueCat API key missing from the build; Tides+ cannot be purchased', {
    level: 'error',
    tags: {
      operation: 'revenuecat-configure',
      reason: 'missing-key',
      platform: Platform.OS,
      envVarName,
    },
  })

  if (__DEV__) {
    console.warn(
      `[purchases] ${envVarName} is not set in this build. RevenueCat stays unconfigured, offerings resolve to null, and every purchase will fail. Supply it as an EAS environment variable.`,
    )
  }
}

const reportConfigureFailure = (error: unknown): void => {
  if (hasReportedConfigureFailure) return
  hasReportedConfigureFailure = true

  Sentry.captureException(error, {
    tags: {
      operation: 'revenuecat-configure',
      reason: 'configure-failed',
      platform: Platform.OS,
    },
  })

  if (__DEV__) {
    console.error(
      '[purchases] Purchases.configure() threw. RevenueCat stays unconfigured, offerings resolve to null, and every purchase will fail.',
      error,
    )
  }
}

const claimOfferingsReport = (reason: OfferingsFailureReason): boolean => {
  if (reportedOfferingsFailures.has(reason)) return false
  reportedOfferingsFailures.add(reason)
  return true
}

const reportOfferingsFetchFailed = (error: unknown): void => {
  if (!claimOfferingsReport('fetch-failed')) return

  Sentry.captureException(error, {
    tags: {
      operation: 'revenuecat-offerings',
      reason: 'fetch-failed',
      platform: Platform.OS,
    },
  })

  if (__DEV__) {
    console.error(
      '[purchases] Purchases.getOfferings() threw. The paywall will show its retry state with no plans.',
      error,
    )
  }
}

const reportOfferingNotFound = (availableOfferings: string[]): void => {
  if (!claimOfferingsReport('offering-not-found')) return

  Sentry.captureMessage(
    `RevenueCat returned no "${REVENUECAT_OFFERING}" offering and no current offering; the paywall has no plans to show`,
    {
      level: 'error',
      tags: {
        operation: 'revenuecat-offerings',
        reason: 'offering-not-found',
        platform: Platform.OS,
        expectedOffering: REVENUECAT_OFFERING,
      },
      contexts: {
        revenuecat: { expectedOffering: REVENUECAT_OFFERING, availableOfferings },
      },
    },
  )

  if (__DEV__) {
    console.warn(
      `[purchases] No offering named "${REVENUECAT_OFFERING}" and none marked current. RevenueCat returned: ${availableOfferings.join(', ') || '(none)'}. Fix the offering identifier in the RevenueCat dashboard.`,
    )
  }
}

export const isRevenueCatReady = (): boolean => configureState === 'ready'

export const revenueCatUnavailableReason = (): RevenueCatUnavailableReason | null =>
  unavailableReason

export const configureRevenueCat = (appUserId: string): boolean => {
  if (configureState === 'ready' && configuredAppUserId === appUserId) return true

  const apiKey = resolveApiKey()
  if (!apiKey) {
    reportMissingApiKey()
    configureState = 'unavailable'
    unavailableReason = 'missing-key'
    return false
  }

  if (configureState === 'unavailable') return false

  try {
    Purchases.configure({ apiKey, appUserID: appUserId })
    if (__DEV__) void Purchases.setLogLevel(LOG_LEVEL.WARN).catch(() => {})
    configureState = 'ready'
    configuredAppUserId = appUserId
    return true
  } catch (error) {
    reportConfigureFailure(error)
    configureState = 'unavailable'
    unavailableReason = 'configure-failed'
    return false
  }
}

export const hasActiveEntitlement = (customerInfo: CustomerInfo | null): boolean =>
  customerInfo !== null && REVENUECAT_ENTITLEMENT in customerInfo.entitlements.active

export const getRevenueCatCustomerInfo = async (): Promise<CustomerInfo | null> => {
  if (!isRevenueCatReady()) return null
  try {
    return await Purchases.getCustomerInfo()
  } catch {
    return null
  }
}

export const getDefaultOffering = async (): Promise<PurchasesOffering | null> => {
  if (!isRevenueCatReady()) return null
  try {
    const offerings = await Purchases.getOfferings()
    const offering = offerings.all[REVENUECAT_OFFERING] ?? offerings.current ?? null
    if (offering === null) reportOfferingNotFound(Object.keys(offerings.all ?? {}))
    return offering
  } catch (error) {
    reportOfferingsFetchFailed(error)
    return null
  }
}

export const purchaseRevenueCatPackage = async (
  pkg: PurchasesPackage,
): Promise<CustomerInfo> => {
  if (!isRevenueCatReady()) throw new Error('RevenueCat is not available')
  const result = await Purchases.purchasePackage(pkg)
  return result.customerInfo
}

export const restoreRevenueCatPurchases = async (): Promise<CustomerInfo> => {
  if (!isRevenueCatReady()) throw new Error('RevenueCat is not available')
  return Purchases.restorePurchases()
}

export type TrialEligibility = 'eligible' | 'notEligible' | 'unknown'

const androidTrialEligibility = (pkg: PurchasesPackage): TrialEligibility => {
  const options = pkg.product.subscriptionOptions
  if (!options || options.length === 0) return 'unknown'
  const purchasableOption = pkg.product.defaultOption
  if (purchasableOption) {
    return purchasableOption.freePhase !== null ? 'eligible' : 'notEligible'
  }
  return options.some((option) => option.freePhase !== null)
    ? 'eligible'
    : 'notEligible'
}

const iosTrialEligibility = async (
  productIdentifier: string,
): Promise<TrialEligibility> => {
  try {
    const eligibilities = await Purchases.checkTrialOrIntroductoryPriceEligibility([
      productIdentifier,
    ])
    const status = eligibilities[productIdentifier]?.status
    if (status === INTRO_ELIGIBILITY_STATUS.INTRO_ELIGIBILITY_STATUS_ELIGIBLE) {
      return 'eligible'
    }
    if (
      status === INTRO_ELIGIBILITY_STATUS.INTRO_ELIGIBILITY_STATUS_INELIGIBLE ||
      status ===
        INTRO_ELIGIBILITY_STATUS.INTRO_ELIGIBILITY_STATUS_NO_INTRO_OFFER_EXISTS
    ) {
      return 'notEligible'
    }
    return 'unknown'
  } catch {
    return 'unknown'
  }
}

export const getTrialEligibility = async (
  pkg: PurchasesPackage | null,
): Promise<TrialEligibility> => {
  if (!pkg || !isRevenueCatReady()) return 'unknown'
  if (Platform.OS === 'android') return androidTrialEligibility(pkg)
  return iosTrialEligibility(pkg.product.identifier)
}

export const addCustomerInfoListener = (
  listener: CustomerInfoUpdateListener,
): (() => void) => {
  if (!isRevenueCatReady()) return () => {}
  Purchases.addCustomerInfoUpdateListener(listener)
  return () => {
    Purchases.removeCustomerInfoUpdateListener(listener)
  }
}

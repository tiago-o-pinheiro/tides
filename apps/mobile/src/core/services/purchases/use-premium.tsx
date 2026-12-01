import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from 'react'
import type {
  CustomerInfo,
  PurchasesOffering,
  PurchasesPackage,
} from 'react-native-purchases'
import { Platform } from 'react-native'
import { invalidateQueries } from '@tides/react-kit'
import { hydrateProfile, useAuth } from '../auth'
import { reconcilePremium } from './reconcile-premium'
import {
  addCustomerInfoListener,
  configureRevenueCat,
  getDefaultOffering,
  getRevenueCatCustomerInfo,
  hasActiveEntitlement,
  purchaseRevenueCatPackage,
  restoreRevenueCatPurchases,
} from './revenuecat'

export interface PremiumContextValue {
  isPremium: boolean
  hasStoreEntitlement: boolean
  isTrialOnly: boolean
  trialLapsed: boolean
  paywallEnabled: boolean
  isLoading: boolean
  offering: PurchasesOffering | null
  packages: PurchasesPackage[]
  monthlyPackage: PurchasesPackage | null
  yearlyPackage: PurchasesPackage | null
  purchase: (pkg: PurchasesPackage) => Promise<void>
  restore: () => Promise<boolean>
  refetchOfferings: () => Promise<void>
}

const PremiumContext = createContext<PremiumContextValue | null>(null)

type PremiumProviderProps = { children: ReactNode }

export const PremiumProvider = ({ children }: PremiumProviderProps) => {
  const { user, profileFresh } = useAuth()
  const serverIsPremium = user?.isPremium ?? false
  // A cache-rendered `user` can carry a stale `paywallEnabled: true` from
  // before a flag flip; hide the paywall until a server-fresh read confirms
  // it this session (fail closed rather than open — see auth-store's
  // `profileFresh`).
  // This iOS release has no approved Tides+ purchase surface. A server flag
  // cannot reveal it in the submitted binary; Android keeps its remote gate.
  const paywallEnabled = Platform.OS !== 'ios' && (user?.paywallEnabled ?? false) && profileFresh
  const userId = user?.id ?? null
  const trialEndsAt = user?.trialEndsAt ?? null

  const [sdkActive, setSdkActive] = useState(false)
  const [offering, setOffering] = useState<PurchasesOffering | null>(null)
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    if (!userId || !paywallEnabled) {
      setIsLoading(false)
      return
    }

    const ready = configureRevenueCat(userId)
    if (!ready) {
      setIsLoading(false)
      return
    }

    let cancelled = false
    void (async () => {
      const [info, current] = await Promise.all([
        getRevenueCatCustomerInfo(),
        getDefaultOffering(),
      ])
      if (cancelled) return
      setSdkActive(hasActiveEntitlement(info))
      setOffering(current)
      setIsLoading(false)
    })()

    return () => {
      cancelled = true
    }
  }, [userId, paywallEnabled])

  useEffect(() => {
    if (!userId || !paywallEnabled) return
    return addCustomerInfoListener((info) => {
      setSdkActive(hasActiveEntitlement(info))
    })
  }, [userId, paywallEnabled])

  const applyCustomerInfo = useCallback(async (info: CustomerInfo) => {
    const entitled = hasActiveEntitlement(info)
    setSdkActive(entitled)
    await hydrateProfile()
    return entitled
  }, [])

  const purchase = useCallback(
    async (pkg: PurchasesPackage) => {
      if (!paywallEnabled) return
      const info = await purchaseRevenueCatPackage(pkg)
      await applyCustomerInfo(info)
    },
    [applyCustomerInfo, paywallEnabled],
  )

  const restore = useCallback(async () => {
    if (!paywallEnabled) return false
    const info = await restoreRevenueCatPurchases()
    return applyCustomerInfo(info)
  }, [applyCustomerInfo, paywallEnabled])

  const refetchOfferings = useCallback(async () => {
    if (!paywallEnabled) return
    const current = await getDefaultOffering()
    setOffering((previous) => current ?? previous)
  }, [paywallEnabled])

  const isPremium = reconcilePremium(serverIsPremium, sdkActive)
  const trialActive = trialEndsAt != null && Date.parse(trialEndsAt) > Date.now()
  const isTrialOnly = trialActive && !sdkActive
  const trialLapsed = trialEndsAt != null && !trialActive && !isPremium && !isLoading

  const knownPremiumRef = useRef(isPremium)
  useEffect(() => {
    if (knownPremiumRef.current === isPremium) return
    knownPremiumRef.current = isPremium
    invalidateQueries(['insights'])
    invalidateQueries(['insight'])
  }, [isPremium])

  const value = useMemo<PremiumContextValue>(
    () => ({
      isPremium,
      hasStoreEntitlement: sdkActive,
      isTrialOnly,
      trialLapsed,
      paywallEnabled,
      isLoading,
      offering,
      packages: offering?.availablePackages ?? [],
      monthlyPackage: offering?.monthly ?? null,
      yearlyPackage: offering?.annual ?? null,
      purchase,
      restore,
      refetchOfferings,
    }),
    [
      isPremium,
      sdkActive,
      isTrialOnly,
      trialLapsed,
      paywallEnabled,
      isLoading,
      offering,
      purchase,
      restore,
      refetchOfferings,
    ],
  )

  return <PremiumContext.Provider value={value}>{children}</PremiumContext.Provider>
}

export const usePremium = (): PremiumContextValue => {
  const ctx = useContext(PremiumContext)
  if (!ctx) {
    throw new Error('usePremium must be used inside <PremiumProvider>')
  }
  return ctx
}

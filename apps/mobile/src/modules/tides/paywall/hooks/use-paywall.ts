import { useCallback, useEffect, useRef, useState } from 'react'
import type { PurchasesPackage } from 'react-native-purchases'
import { usePremium } from '../../../../core/services/purchases'
import { useHaze } from '../../../../common/components'
import { useTranslate } from '../../../language'
import { useTrialEligibility } from './use-trial-eligibility'

export type PaywallPlan = 'yearly' | 'monthly'
export type PaywallStatus = 'idle' | 'loading' | 'success' | 'error'
export type RestoreMessage = 'none-found' | 'store-error'

export type PaywallLine = {
  plan: PaywallPlan
  name: string
  price: string
  sub?: string
  caption?: string
}

const SUCCESS_HAZE_MS = 2200

const wasUserCancelled = (error: unknown): boolean =>
  typeof error === 'object' &&
  error !== null &&
  (error as { userCancelled?: boolean }).userCancelled === true

type UsePaywallArgs = {
  onDismiss: () => void
}

export const usePaywall = ({ onDismiss }: UsePaywallArgs) => {
  const {
    yearlyPackage,
    monthlyPackage,
    offering,
    purchase,
    restore,
    refetchOfferings,
  } = usePremium()
  const haze = useHaze()
  const t = useTranslate()

  const [plan, setPlan] = useState<PaywallPlan>('yearly')
  const [status, setStatus] = useState<PaywallStatus>('idle')
  const [restoring, setRestoring] = useState(false)
  const [restoreMessage, setRestoreMessage] = useState<RestoreMessage | null>(null)

  const offeringMissingAtOpenRef = useRef(offering === null)
  useEffect(() => {
    if (offeringMissingAtOpenRef.current) void refetchOfferings()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  const selectedPackage: PurchasesPackage | null =
    plan === 'yearly' ? yearlyPackage : monthlyPackage
  const canCommit = selectedPackage !== null && status !== 'loading'

  const trialEligibility = useTrialEligibility(selectedPackage)
  const showTrial = trialEligibility === 'eligible'

  const yearlyMonthlyEquivalent = yearlyPackage?.product.pricePerMonthString ?? null

  const monthlyPricePerYear = monthlyPackage?.product.pricePerYear ?? null
  const yearlyPrice = yearlyPackage?.product.price ?? null
  const savingsPercent =
    monthlyPricePerYear !== null && yearlyPrice !== null && monthlyPricePerYear > 0
      ? Math.round((1 - yearlyPrice / monthlyPricePerYear) * 100)
      : null
  const showSavings = savingsPercent !== null && savingsPercent > 0

  const yearlySub =
    yearlyMonthlyEquivalent === null
      ? null
      : showSavings
        ? t('paywall.plan.yearly.sub.savings', {
            price: yearlyMonthlyEquivalent,
            percent: String(savingsPercent),
          })
        : t('paywall.plan.yearly.sub', { price: yearlyMonthlyEquivalent })

  const lines: readonly PaywallLine[] = [
    ...(yearlyPackage
      ? [
          {
            plan: 'yearly' as const,
            name: t('paywall.plan.yearly'),
            price: yearlyPackage.product.priceString,
            ...(yearlySub !== null ? { sub: yearlySub } : {}),
            caption: t('paywall.plan.yearly.caption'),
          },
        ]
      : []),
    ...(monthlyPackage
      ? [
          {
            plan: 'monthly' as const,
            name: t('paywall.plan.monthly'),
            price: monthlyPackage.product.priceString,
            caption: t('paywall.plan.monthly.caption'),
          },
        ]
      : []),
  ]

  const disclosureLine =
    showTrial && selectedPackage !== null
      ? t(
          plan === 'yearly'
            ? 'paywall.disclosure.trial.yearly'
            : 'paywall.disclosure.trial.monthly',
          { price: selectedPackage.product.priceString },
        )
      : null

  const select = useCallback((next: PaywallPlan) => {
    setPlan(next)
    setStatus((prev) => (prev === 'error' ? 'idle' : prev))
    setRestoreMessage(null)
  }, [])

  const commit = useCallback(async () => {
    if (!selectedPackage || status === 'loading') return
    setStatus('loading')
    try {
      await purchase(selectedPackage)
      setStatus('success')
      haze.show({
        message: t('paywall.success.haze'),
        tone: 'acknowledged',
        dedupeKey: 'paywall.success',
        durationMs: SUCCESS_HAZE_MS,
        throttleMs: 1500,
      })
      onDismiss()
    } catch (error) {
      setStatus(wasUserCancelled(error) ? 'idle' : 'error')
    }
  }, [selectedPackage, status, purchase, haze, t, onDismiss])

  const restorePurchases = useCallback(async () => {
    if (restoring) return
    setRestoring(true)
    setRestoreMessage(null)
    try {
      const entitled = await restore()
      if (entitled) {
        haze.show({
          message: t('paywall.restore.haze'),
          tone: 'acknowledged',
          dedupeKey: 'paywall.restore',
          durationMs: SUCCESS_HAZE_MS,
          throttleMs: 1500,
        })
        onDismiss()
      } else {
        setRestoreMessage('none-found')
      }
    } catch {
      setRestoreMessage('store-error')
    } finally {
      setRestoring(false)
    }
  }, [restoring, restore, haze, t, onDismiss])

  const retryPlans = useCallback(() => {
    setRestoreMessage(null)
    void refetchOfferings()
  }, [refetchOfferings])

  return {
    plan,
    status,
    select,
    commit,
    restorePurchases,
    restoring,
    restoreMessage,
    retryPlans,
    showTrial,
    lines,
    selectedPackage,
    canCommit,
    disclosureLine,
  } as const
}

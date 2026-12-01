import { usePremium } from '../../../../core/services/purchases'
import { useTranslate } from '../../../language'

export type DeleteSubscriptionNotice = {
  notice: string
  manageLabel: string
  manageHint: string
}

export const useDeleteSubscriptionNotice =
  (): DeleteSubscriptionNotice | null => {
    const { hasStoreEntitlement } = usePremium()
    const t = useTranslate()
    if (!hasStoreEntitlement) return null
    return {
      notice: t('you.data.delete.subscription.aside'),
      manageLabel: t('you.data.delete.subscription.manage'),
      manageHint: t('you.data.delete.subscription.manage-hint'),
    }
  }

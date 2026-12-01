import { useEffect, type ReactNode } from 'react'
import { completeFirstOpen } from '../../modules/onboarding/lib/first-entry-handoff'
import { PremiumProvider } from '../services/purchases'

type FirstOpenLatchProps = {
  onboardedAt: string | null
  isServerFresh: boolean
  children: ReactNode
}

export const FirstOpenLatch = ({ onboardedAt, isServerFresh, children }: FirstOpenLatchProps) => {
  const isUnlatched = onboardedAt === null && isServerFresh
  useEffect(() => {
    if (isUnlatched) completeFirstOpen()
  }, [isUnlatched])
  return <PremiumProvider>{children}</PremiumProvider>
}

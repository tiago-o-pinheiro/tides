import { tidesPlusConfig } from './config'

export type PremiumFields = {
  isPremium: boolean
  trialEndsAt: Date | null
  foundingMember: boolean
}

export const effectiveIsPremium = (user: PremiumFields, now: Date = new Date()): boolean =>
  tidesPlusConfig.freeWhileSmall() ||
  user.isPremium ||
  user.foundingMember ||
  (user.trialEndsAt != null && user.trialEndsAt.getTime() > now.getTime())

export const PREMIUM_SELECT = {
  isPremium: true,
  trialEndsAt: true,
  foundingMember: true,
} as const

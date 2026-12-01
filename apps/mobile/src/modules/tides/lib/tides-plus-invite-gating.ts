import { shouldInviteToTidesPlus } from '../paywall/lib/tides-plus'

type EcoInviteInput = {
  isPremium: boolean
  hasOpenPaywall: boolean
  heroPresent: boolean
  glimpseActive: boolean
  patternInvitePresent: boolean
  astrologyEnabled: boolean
}

type WeeklyInviteInput = {
  isPremium: boolean
  hasOpenPaywall: boolean
  weeklyPresent: boolean
  hasEntries: boolean
}

type PatternInviteInput = {
  isPremium: boolean
  hasOpenPaywall: boolean
  patternPresent: boolean
  glimpseActive: boolean
}

export const shouldShowEcoInvite = ({
  isPremium,
  hasOpenPaywall,
  heroPresent,
  glimpseActive,
  patternInvitePresent,
  astrologyEnabled,
}: EcoInviteInput): boolean =>
  shouldInviteToTidesPlus(isPremium) &&
  hasOpenPaywall &&
  !heroPresent &&
  !glimpseActive &&
  !patternInvitePresent &&
  astrologyEnabled

/**
 * The layer no longer gates this. It only ever did because the invite's own
 * string named the natal chart, which is not a depth a layer-off reader can be
 * sold — `patterns.invite.layerOff` names the lag depths alone, so the offer
 * is true either way.
 */
export const shouldShowPatternInvite = ({
  isPremium,
  hasOpenPaywall,
  patternPresent,
  glimpseActive,
}: PatternInviteInput): boolean =>
  shouldInviteToTidesPlus(isPremium) && hasOpenPaywall && patternPresent && !glimpseActive

export const shouldShowWeeklyInvite = ({
  isPremium,
  hasOpenPaywall,
  weeklyPresent,
  hasEntries,
}: WeeklyInviteInput): boolean =>
  shouldInviteToTidesPlus(isPremium) &&
  hasOpenPaywall &&
  !weeklyPresent &&
  hasEntries

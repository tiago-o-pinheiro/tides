type TidesPlusRoute = 'paywall' | 'manage'

export const tidesPlusRoute = (
  isPremium: boolean,
  isTrialOnly: boolean,
): TidesPlusRoute => (isPremium && !isTrialOnly ? 'manage' : 'paywall')

export const shouldInviteToTidesPlus = (isPremium: boolean): boolean => !isPremium

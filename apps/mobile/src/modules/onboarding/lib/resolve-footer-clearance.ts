import { sizes } from '@tides/styleguide'

export const resolveFooterClearance = (keyboardLift = 0): number =>
  keyboardLift > 0
    ? sizes.onboardingFooterClearanceLifted
    : sizes.onboardingFooterClearance

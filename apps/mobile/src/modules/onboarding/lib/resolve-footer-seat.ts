import { sizes } from '@tides/styleguide'

export const resolveFooterSeat = (keyboardCushion = 0): number =>
  keyboardCushion > 0 ? sizes.onboardingFooterKeyboardGap : sizes.onboardingFooterLift

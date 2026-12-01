import { describe, expect, it, vi } from 'vitest'

vi.mock('react-native-reanimated', () => ({
  Easing: { bezier: () => (t: number) => t },
}))

import { sizes, spacing } from '@tides/styleguide'
import { resolveFooterSeat } from './resolve-footer-seat'

describe('[resolveFooterSeat]', () => {
  it('Given no keyboard, should rest the footer one onboarding lift above the safe area, exactly where it rests today', () => {
    expect(resolveFooterSeat()).toBe(sizes.onboardingFooterLift)
    expect(resolveFooterSeat(0)).toBe(28)
  })

  it('Given the keyboard is up, should seat the footer sixteen above the keys, as boards A02 and A04 draw it', () => {
    expect(resolveFooterSeat(288)).toBe(sizes.onboardingFooterKeyboardGap)
    expect(sizes.onboardingFooterKeyboardGap).toBe(spacing[4])
    expect(spacing[4]).toBe(16)
  })
})

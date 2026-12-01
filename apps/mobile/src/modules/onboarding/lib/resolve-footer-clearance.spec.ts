import { describe, expect, it, vi } from 'vitest'

vi.mock('react-native-reanimated', () => ({
  Easing: { bezier: () => (t: number) => t },
}))

import { sizes } from '@tides/styleguide'
import { resolveFooterClearance } from './resolve-footer-clearance'

describe('[resolveFooterClearance]', () => {
  it('Given a resting composition, should keep the full breath above the footer', () => {
    expect(resolveFooterClearance()).toBe(sizes.onboardingFooterClearance)
    expect(resolveFooterClearance(0)).toBe(sizes.onboardingFooterClearance)
  })

  it('Given the keyboard has taken the lower half, should not spend that room on empty canvas', () => {
    expect(resolveFooterClearance(288)).toBe(sizes.onboardingFooterClearanceLifted)
    expect(sizes.onboardingFooterClearanceLifted).toBeLessThan(
      sizes.onboardingFooterClearance,
    )
  })
})

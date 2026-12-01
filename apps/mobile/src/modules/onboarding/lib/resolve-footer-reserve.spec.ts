import { describe, expect, it, vi } from 'vitest'

vi.mock('react-native-reanimated', () => ({
  Easing: { bezier: () => (t: number) => t },
}))

import { sizes } from '@tides/styleguide'
import { resolveFooterReserve } from './resolve-footer-reserve'

const tallestFooterTheFloorCovers =
  sizes.onboardingFooterReserveFloor -
  sizes.onboardingFooterLift -
  sizes.onboardingFooterClearance

describe('[resolveFooterReserve]', () => {
  it('Given nothing has measured itself yet, should already clear the tallest footer shape', () => {
    expect(resolveFooterReserve(0)).toBe(sizes.onboardingFooterReserveFloor)
  })

  it("Given a footer that fits under the floor, should not shrink to hug it", () => {
    expect(resolveFooterReserve(120)).toBe(sizes.onboardingFooterReserveFloor)
    expect(resolveFooterReserve(tallestFooterTheFloorCovers)).toBe(
      sizes.onboardingFooterReserveFloor,
    )
  })

  it("Given a footer taller than the floor covers, should leave exactly the clearance above the footer's lifted top edge", () => {
    const measurementsAboveTheFloor = [
      tallestFooterTheFloorCovers + 1,
      220,
      300,
      480,
    ]

    measurementsAboveTheFloor.forEach((measured) => {
      const gapAboveFooter =
        resolveFooterReserve(measured) - measured - sizes.onboardingFooterLift

      expect(gapAboveFooter).toBe(sizes.onboardingFooterClearance)
    })
  })

  it('Given a footer just over what the floor covers, should clear it by a full breath rather than hugging it', () => {
    expect(resolveFooterReserve(tallestFooterTheFloorCovers + 1)).toBe(
      sizes.onboardingFooterReserveFloor + 1,
    )
  })

  it('Given the clearance is a design value, should read it from the styleguide rather than a bare step', () => {
    expect(sizes.onboardingFooterClearance).toBe(40)
  })

  it('Given the keyboard has already lifted the composition, should ask for the footer alone rather than hold the resting floor', () => {
    const shortFooter = 72

    expect(resolveFooterReserve(shortFooter, 300)).toBe(
      shortFooter + sizes.onboardingFooterKeyboardGap + sizes.onboardingFooterClearanceLifted,
    )
  })

  it('Given any footer over an open keyboard, should leave the lifted clearance and nothing more above the footer the keyboard seats', () => {
    ;[72, 120, 184, 260].forEach((measured) => {
      const gapAboveFooter =
        resolveFooterReserve(measured, 288) - measured - sizes.onboardingFooterKeyboardGap

      expect(gapAboveFooter).toBe(sizes.onboardingFooterClearanceLifted)
      expect(gapAboveFooter).toBeLessThan(sizes.onboardingFooterClearance)
    })
  })

  it('Given a keyboard event lands before the footer has measured itself, should keep the first-frame guard', () => {
    expect(resolveFooterReserve(0, 300)).toBe(sizes.onboardingFooterReserveFloor)
  })
})

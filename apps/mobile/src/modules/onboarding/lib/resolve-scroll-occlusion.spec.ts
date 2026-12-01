import { describe, expect, it, vi } from 'vitest'

vi.mock('react-native-reanimated', () => ({
  Easing: { bezier: () => (t: number) => t },
}))

import { sizes } from '@tides/styleguide'
import { resolveFooterReserve } from './resolve-footer-reserve'
import { resolveScrollOcclusion } from './resolve-scroll-occlusion'

const seatedFooterOcclusion = (measuredFooterHeight: number, keyboardCushion: number) =>
  (keyboardCushion > 0 ? sizes.onboardingFooterKeyboardGap : sizes.onboardingFooterLift) +
  keyboardCushion +
  measuredFooterHeight

describe('[resolveScrollOcclusion]', () => {
  it('Given a measured footer, should cover the whole band the footer sits over', () => {
    const measurements = [0, 72, 136, 184, 260, 420]

    measurements.forEach((measured) => {
      expect(resolveScrollOcclusion(resolveFooterReserve(measured))).toBeGreaterThanOrEqual(
        seatedFooterOcclusion(measured, 0),
      )
    })
  })

  it('Given an open keyboard lifting the footer, should follow the lift rather than stay at the resting band', () => {
    const measured = 184
    const cushion = 288

    expect(
      resolveScrollOcclusion(resolveFooterReserve(measured, cushion) + cushion, cushion),
    ).toBeGreaterThanOrEqual(seatedFooterOcclusion(measured, cushion))
  })

  it('Given an open keyboard, should end the viewport at the seated footer\'s top edge rather than a band of bare canvas above it', () => {
    const measured = 184
    const cushion = 288

    expect(
      resolveScrollOcclusion(resolveFooterReserve(measured, cushion) + cushion, cushion),
    ).toBe(seatedFooterOcclusion(measured, cushion))
  })

  it('Given the reserve it is taken from, should leave the clearance behind for the content to breathe into', () => {
    const reserve = resolveFooterReserve(184) + 288

    expect(reserve - resolveScrollOcclusion(reserve)).toBe(sizes.onboardingFooterClearance)
  })

  it('Given an open keyboard, should hand back only the lifted clearance so the fields sit close to the commit', () => {
    const cushion = 288
    const reserve = resolveFooterReserve(184, cushion) + cushion

    expect(reserve - resolveScrollOcclusion(reserve, cushion)).toBe(
      sizes.onboardingFooterClearanceLifted,
    )
  })

  it('Given a reserve smaller than the clearance, should not push the viewport past the safe area', () => {
    expect(resolveScrollOcclusion(0)).toBe(0)
    expect(resolveScrollOcclusion(sizes.onboardingFooterClearance - 1)).toBe(0)
  })
})

import { describe, expect, it, vi } from 'vitest'
import { sizes, spacing, typography } from '@tides/styleguide'

vi.mock('react-native-reanimated', () => ({
  Easing: {
    bezier: () => (t: number) => t,
    out: (fn: unknown) => fn,
    inOut: (fn: unknown) => fn,
    linear: (t: number) => t,
    cubic: (t: number) => t,
  },
}))

import {
  POPUP_CLOSE_BLOCK,
  POPUP_READING_MIN,
  popupGapUnit,
  popupOrbSize,
  popupTitleBind,
  popupTitleBlock,
  popupTitleGap,
  popupTopPad,
} from './popup-orb-size'

const readingZone = (viewportHeight: number, identityEstimate: number): number =>
  viewportHeight -
  popupTopPad(viewportHeight) -
  identityEstimate -
  POPUP_CLOSE_BLOCK -
  spacing[4] -
  popupOrbSize(viewportHeight, identityEstimate) * sizes.orb.modalBlockFactor

describe('[popupGapUnit / popupTopPad]', () => {
  it('Given a tall viewport, should use the roomy gap and top padding', () => {
    expect(popupGapUnit(869)).toBe(spacing[6])
    expect(popupTopPad(869)).toBe(spacing[8])
  })

  it('Given a viewport under the compact threshold, should tighten both', () => {
    expect(popupGapUnit(667)).toBe(spacing[4])
    expect(popupTopPad(667)).toBe(spacing[5])
  })
})

describe('[popupTitleGap / popupTitleBind]', () => {
  it('Given a tall viewport, should break above the title and bind below it', () => {
    expect(popupTitleGap(869)).toBe(spacing[9])
    expect(popupTitleBind(869)).toBe(spacing[3])
  })

  it('Given a compact viewport, should compress both in step', () => {
    expect(popupTitleGap(667)).toBe(spacing[6])
    expect(popupTitleBind(667)).toBe(spacing[2])
  })

  it('Given any viewport, should separate the title from its caption more than from its prose', () => {
    ;[869, 667].forEach((viewportHeight) => {
      expect(popupTitleGap(viewportHeight)).toBeGreaterThan(
        popupTitleBind(viewportHeight),
      )
    })
  })
})

describe('[popupTitleBlock]', () => {
  it('Given a tall viewport, should reserve the break gap plus the clamped title', () => {
    expect(popupTitleBlock(869)).toBe(
      spacing[9] + typography.title3.lineHeight * sizes.text.modalTitleLines,
    )
  })

  it('Given a compact viewport, should reserve the tightened break gap', () => {
    expect(popupTitleBlock(667)).toBe(
      spacing[6] + typography.title3.lineHeight * sizes.text.modalTitleLines,
    )
  })
})

describe('[popupOrbSize]', () => {
  it('Given a tall viewport, should sit between the modal bounds', () => {
    const orbSize = popupOrbSize(869, 202)
    expect(orbSize).toBeGreaterThanOrEqual(sizes.orb.modalMin)
    expect(orbSize).toBeLessThanOrEqual(sizes.orb.modalMax)
  })

  it('Given a very short viewport, should never fall under the minimum', () => {
    expect(popupOrbSize(480, 226)).toBe(sizes.orb.modalMin)
  })

  it('Given a very tall viewport, should cap at the maximum', () => {
    expect(popupOrbSize(1180, 114)).toBe(sizes.orb.modalMax)
  })

  it('Given a phone-sized viewport, should leave the reading zone its minimum', () => {
    const viewports = [869, 800, 736, 667]
    const identityEstimates = [202, 226, 114]
    viewports.forEach((viewportHeight) => {
      identityEstimates.forEach((identityEstimate) => {
        expect(readingZone(viewportHeight, identityEstimate)).toBeGreaterThanOrEqual(
          POPUP_READING_MIN,
        )
      })
    })
  })

  it('Given a viewport too short for both, should keep the orb at its floor and let the reading zone scroll', () => {
    expect(popupOrbSize(560, 202)).toBe(sizes.orb.modalMin)
    expect(readingZone(560, 202)).toBeGreaterThan(0)
  })
})

describe('[POPUP_CLOSE_BLOCK]', () => {
  it('Given the close word set as a chrome QuietAction, should reserve its 20 pt line between two gaps', () => {
    expect(typography.action.lineHeight).toBe(20)
    expect(POPUP_CLOSE_BLOCK).toBe(spacing[6] + typography.action.lineHeight + spacing[6])
  })
})

import { describe, expect, it, vi } from 'vitest'
import * as bands from './scroll-edge-bands'

vi.mock('react-native-reanimated', () => ({
  Easing: { bezier: () => (progress: number) => progress },
}))

const { coverBarZone, coverChromeGeometry, statusBarEdgeBand } = bands

describe('[scroll edge bands]', () => {
  it('Given a status-bar inset, should fade from just under the clock to 48pt below it', () => {
    expect(statusBarEdgeBand(30)).toEqual({ fadeStart: 26, fadeEnd: 78 })
  })

  it('Given an inset, should size the bar zone as the inset plus one touch target', () => {
    expect(coverBarZone(59)).toBe(103)
  })

  it('Given a cover, should flip the control one disc height before the cover edge reaches it and lift the mask until the cover leaves the fade band', () => {
    expect(coverChromeGeometry(59, 400)).toEqual({ flipAt: 400 - 103 - 44, restUntil: 400 - (59 + 48) })
  })

  it('Given a cover shorter than the bar zone, should never go negative', () => {
    expect(coverChromeGeometry(59, 50)).toEqual({ flipAt: 0, restUntil: 0 })
  })

  it('Given the retired band helpers, should no longer export them', () => {
    expect(bands).not.toHaveProperty('pageEdgeBand')
    expect(bands).not.toHaveProperty('coverScrimGeometry')
  })
})

import { describe, expect, it, vi } from 'vitest'

vi.mock('react-native-reanimated', () => ({
  Easing: { bezier: () => (progress: number) => progress },
}))

const { opacity, sizes } = await import('@tides/styleguide')
const { alphaAt } = await import('./sweep-alpha')

const CASES: ReadonlyArray<readonly [number, number, number]> = [
  [0, 0, 0.55],
  [0, 1, 0.55],
  [0.34375, 0, 0.9],
  [0.5, 0.5, 0.9],
  [0.5, 0.25, 0.55 + 0.35 * (1 - 0.25 / 0.48)],
  [0.5, 0, 0.55],
  [0.65625, 1, 0.9],
  [1, 0.5, 0.55],
]

describe('[alphaAt] the ridge', () => {
  it.each(CASES)('Given phi %s and u %s, should sit at %s', (phi, u, expected) => {
    expect(alphaAt(u, phi)).toBeCloseTo(expected, 10)
  })

  it('Given the dwell at phi 1, should rest at the floor for every position on the line', () => {
    for (let u = 0; u <= 1.0001; u += 0.05) {
      expect(alphaAt(u, 1)).toBeCloseTo(opacity.wait.floor, 10)
    }
  })

  it('Given the restart at phi 0, should also sit at the floor everywhere, so the loop never jumps', () => {
    for (let u = 0; u <= 1.0001; u += 0.05) {
      expect(alphaAt(u, 0)).toBeCloseTo(opacity.wait.floor, 10)
    }
  })

  it('Given any position and phase, should stay inside the ruled endpoints', () => {
    for (let phi = 0; phi <= 1.0001; phi += 0.02) {
      for (let u = 0; u <= 1.0001; u += 0.05) {
        expect(alphaAt(u, phi)).toBeGreaterThanOrEqual(opacity.wait.floor)
        expect(alphaAt(u, phi)).toBeLessThanOrEqual(opacity.wait.peak)
      }
    }
  })

  it('Given the peak at mid-line, should light the whole line rather than one word', () => {
    for (let u = 0.03; u <= 0.97; u += 0.02) {
      expect(alphaAt(u, 0.5)).toBeGreaterThan(opacity.wait.floor)
    }
  })

  it('Given the ridge, should measure 0.96 line-widths wide, so neighbours always differ smoothly', () => {
    const litSpan = (phi: number): number => {
      let span = 0
      for (let u = -2; u <= 2; u += 0.0005) {
        if (alphaAt(u, phi) > opacity.wait.floor) span += 0.0005
      }
      return span
    }

    expect(litSpan(0.5)).toBeCloseTo(2 * sizes.sweep.bandHalfWidth, 2)
  })
})

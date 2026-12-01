import { describe, expect, it, vi } from 'vitest'

vi.mock('react-native-reanimated', () => ({
  Easing: { bezier: () => (progress: number) => progress },
}))

const { sizes } = await import('@tides/styleguide')
const { fadeIndex, lastLineMul } = await import('./last-line-fade')

const MAX_LINES = sizes.text.reflectionCardLines

describe('[lastLineMul] the ramp', () => {
  it('Given a chunk at or before the solid edge, should render at full body ink', () => {
    expect(lastLineMul(0)).toBe(1)
    expect(lastLineMul(0.2)).toBe(1)
    expect(lastLineMul(sizes.arrival.lastLineSolidUntil)).toBe(1)
  })

  it('Given a chunk past the gone edge, should render at nothing while keeping its width', () => {
    expect(lastLineMul(sizes.arrival.lastLineGoneAt)).toBe(0)
    expect(lastLineMul(0.97)).toBe(0)
    expect(lastLineMul(1)).toBe(0)
  })

  it('Given a chunk between the edges, should fall linearly', () => {
    expect(lastLineMul(0.7)).toBeCloseTo((0.94 - 0.7) / 0.48, 10)
    expect(lastLineMul(0.7)).toBeCloseTo(0.5, 10)
  })

  it('Given the line read left to right, should never rise again', () => {
    let previous = lastLineMul(0)
    for (let u = 0; u <= 1.0001; u += 0.01) {
      const current = lastLineMul(u)
      expect(current).toBeLessThanOrEqual(previous + 1e-12)
      previous = current
    }
  })
})

describe('[fadeIndex] when the fade applies', () => {
  it('Given a body that exactly fills the clamp, should not fade — the sentence ends there', () => {
    expect(fadeIndex(MAX_LINES, MAX_LINES)).toBe(-1)
  })

  it('Given a shorter body, should not fade', () => {
    expect(fadeIndex(1, MAX_LINES)).toBe(-1)
    expect(fadeIndex(2, MAX_LINES)).toBe(-1)
  })

  it('Given a body that genuinely continues, should dissolve the last rendered line', () => {
    expect(fadeIndex(MAX_LINES + 1, MAX_LINES)).toBe(MAX_LINES - 1)
    expect(fadeIndex(40, MAX_LINES)).toBe(MAX_LINES - 1)
  })
})

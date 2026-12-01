import { describe, expect, it, vi } from 'vitest'

vi.mock('react-native-reanimated', () => ({
  Easing: { bezier: () => (progress: number) => progress },
}))

const { arrivalBodyLines, arrivalSlotHeight, ARRIVAL_FONT_SCALE_CEILING } = await import('./arrival-slot-height')

describe('[arrivalBodyLines]', () => {
  it('Given Android above 1.5, should give the body one line', () => {
    expect(arrivalBodyLines(1.6, 'android')).toBe(1)
    expect(arrivalBodyLines(2, 'android')).toBe(1)
  })

  it('Given Android at or below 1.5, should give the body two lines', () => {
    expect(arrivalBodyLines(1, 'android')).toBe(2)
    expect(arrivalBodyLines(1.5, 'android')).toBe(2)
  })

  it('Given iOS at any scale, should give the body two lines', () => {
    expect(arrivalBodyLines(1, 'ios')).toBe(2)
    expect(arrivalBodyLines(2, 'ios')).toBe(2)
  })
})

describe('[arrivalSlotHeight]', () => {
  it('Given scale 1, should measure the §3.1 slot', () => {
    expect(arrivalSlotHeight()).toBe(161)
    expect(arrivalSlotHeight(1, 'ios')).toBe(161)
    expect(arrivalSlotHeight(1, 'android')).toBe(161)
  })

  it('Given the ceiling, should stop growing on iOS and hold one body line on Android past 1.5', () => {
    expect(arrivalSlotHeight(1.3, 'ios')).toBeCloseTo(185, 10)
    expect(arrivalSlotHeight(2, 'ios')).toBeCloseTo(190.2, 10)
    expect(arrivalSlotHeight(2, 'android')).toBeCloseTo(189, 10)
  })

  it('Given the per-role ceilings, should mirror the props the block renders with', () => {
    expect(ARRIVAL_FONT_SCALE_CEILING).toEqual({ title: 1.3, body: 1.4, button: 1.3 })
  })
})

import { affectMap, sizes } from '@tides/styleguide'
import { describe, expect, it, vi } from 'vitest'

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
  clamp,
  clamp01,
  FIELD_CENTRE,
  FIELD_VIEW_BOX,
  INTENSITY_RING_RADII,
  pointOnField,
  radiusForIntensity,
} from './polar-field'

const { fieldRadius, bleedCeiling } = affectMap

describe('[radiusForIntensity]', () => {
  it('Given the five intensities, should walk the ladder the spec prints', () => {
    const ladder = [24.2, 42.35, 60.5, 78.65, 96.8]
    ladder.forEach((expected, index) => {
      expect(radiusForIntensity(index + 1)).toBeCloseTo(expected, 6)
    })
    expect(ladder.map((step) => Math.round(step * 10) / 10)).toEqual([
      24.2, 42.4, 60.5, 78.7, 96.8,
    ])
  })

  it('Given the faintest intensity, should keep it off the exact centre, which belongs to the haze', () => {
    expect(radiusForIntensity(1)).toBeGreaterThan(0.2 * fieldRadius)
  })

  it('Given the fullest intensity, should stay clear of the label ring and never reach the bleed ceiling', () => {
    expect(radiusForIntensity(5)).toBeLessThan(0.9 * fieldRadius)
    expect(radiusForIntensity(5)).toBeLessThan(bleedCeiling)
  })

  it('Given an intensity outside the scale, should clamp rather than escape the field', () => {
    expect(radiusForIntensity(0)).toBe(radiusForIntensity(1))
    expect(radiusForIntensity(9)).toBe(radiusForIntensity(5))
  })
})

describe('[pointOnField]', () => {
  it('Given zero degrees, should sit at the top of the field', () => {
    const { x, y } = pointOnField(50, 0)
    expect(x).toBeCloseTo(FIELD_CENTRE.x, 6)
    expect(y).toBeCloseTo(FIELD_CENTRE.y - 50, 6)
  })

  it('Given ninety degrees, should advance counter-clockwise to the left', () => {
    const { x, y } = pointOnField(50, 90)
    expect(x).toBeCloseTo(FIELD_CENTRE.x - 50, 6)
    expect(y).toBeCloseTo(FIELD_CENTRE.y, 6)
  })

  it('Given two hundred and seventy degrees, should land on the right', () => {
    expect(pointOnField(50, 270).x).toBeCloseTo(FIELD_CENTRE.x + 50, 6)
  })

  it('Given a zero radius, should resolve to the centre', () => {
    expect(pointOnField(0, 137)).toEqual(FIELD_CENTRE)
  })
})

describe('[clamp]', () => {
  it('Given values around the bounds, should hold them inside', () => {
    expect(clamp(-3, 0, 2)).toBe(0)
    expect(clamp(9, 0, 2)).toBe(2)
    expect(clamp(1, 0, 2)).toBe(1)
    expect(clamp01(1.4)).toBe(1)
    expect(clamp01(-0.2)).toBe(0)
  })
})

describe('[INTENSITY_RING_RADII]', () => {
  it('Given each intensity, should ring at exactly the radius its dots are placed on', () => {
    INTENSITY_RING_RADII.forEach((r, i) => expect(r).toBe(radiusForIntensity(i + 1)))
  })

  it('Given the five integer intensities, should draw five rings and no more', () => {
    expect(INTENSITY_RING_RADII).toHaveLength(5)
  })

  it('Given the outermost ring, should sit inside the field so the grid is never a rim', () => {
    const outermost = INTENSITY_RING_RADII[INTENSITY_RING_RADII.length - 1] ?? 0

    expect(outermost).toBeLessThan(affectMap.fieldRadius)
    expect(affectMap.fieldRadius - outermost).toBeGreaterThan(10)
  })
})

describe('[FIELD_VIEW_BOX]', () => {
  it('Given the view radius, should crop the window rather than move a single coordinate', () => {
    expect(FIELD_VIEW_BOX).toBe('26 26 236 236')
    expect(FIELD_CENTRE).toEqual({ x: 144, y: 144 })
  })

  it('Given the outermost dot and its arrival halo, should keep the whole bloom inside the crop', () => {
    const outermost =
      radiusForIntensity(5) +
      (affectMap.jitter.radiusSpanRatio * affectMap.fieldRadius) / 2 +
      affectMap.halo.radius

    expect(outermost).toBeLessThan(affectMap.viewRadius)
  })
})

describe('[fieldRadius]', () => {
  it('Given the shipped mood orb, should size the field to exactly its diameter', () => {
    expect(affectMap.fieldRadius * 2).toBe(sizes.orb.default)
  })
})

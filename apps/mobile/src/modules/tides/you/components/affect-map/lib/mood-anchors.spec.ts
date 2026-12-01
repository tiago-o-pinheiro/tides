import { colors } from '@tides/styleguide'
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
  ANCHOR_THETA_BY_SLOT,
  isMoodSlot,
  MOOD_SLOTS,
  ORB_KEY_BY_SLOT,
  orbCoreForSlot as orbCoreForSlotIn,
} from './mood-anchors'
import { FIELD_CENTRE, pointOnField } from './polar-field'

const orbCoreForSlot = (slot: Parameters<typeof orbCoreForSlotIn>[0]) => orbCoreForSlotIn(slot, colors)

describe('[ORB_KEY_BY_SLOT]', () => {
  it('Given the shipped palette mapping, should resolve each slot to the hue Today already paints', () => {
    expect([...ORB_KEY_BY_SLOT]).toEqual(['great', 'good', 'neutral', 'tide', 'low'])
  })

  it('Given the heaviest slot, should resolve to the cold blue-grey and never to the gold', () => {
    expect(orbCoreForSlot(4)).toBe(colors.orb.low.core)
    expect(orbCoreForSlot(4)).not.toBe(colors.orb.great.core)
  })

  it('Given every slot, should carry the core hex the spec table names', () => {
    expect(MOOD_SLOTS.map(orbCoreForSlot)).toEqual([
      '#caa45e',
      '#7da691',
      '#a8b1b9',
      '#b07d57',
      '#7b8a9a',
    ])
  })
})

describe('[ANCHOR_THETA_BY_SLOT]', () => {
  it('Given the brightest slot, should land upper-right', () => {
    const { x, y } = pointOnField(100, ANCHOR_THETA_BY_SLOT[0])
    expect(x).toBeGreaterThan(FIELD_CENTRE.x)
    expect(y).toBeLessThan(FIELD_CENTRE.y)
  })

  it('Given the heaviest slot, should land lower-left, below the horizontal', () => {
    const { x, y } = pointOnField(100, ANCHOR_THETA_BY_SLOT[4])
    expect(x).toBeLessThan(FIELD_CENTRE.x)
    expect(y).toBeGreaterThan(FIELD_CENTRE.y)
  })

  it('Given the two activated words, should sit above the horizontal and the three settled ones below', () => {
    const above = [0, 3] as const
    const below = [1, 2, 4] as const
    above.forEach((slot) => {
      expect(pointOnField(100, ANCHOR_THETA_BY_SLOT[slot]).y).toBeLessThan(FIELD_CENTRE.y)
    })
    below.forEach((slot) => {
      expect(pointOnField(100, ANCHOR_THETA_BY_SLOT[slot]).y).toBeGreaterThan(FIELD_CENTRE.y)
    })
  })

  it('Given the crown of the circle, should belong to no mood', () => {
    expect([...ANCHOR_THETA_BY_SLOT]).not.toContain(0)
    expect([...ANCHOR_THETA_BY_SLOT]).not.toContain(360)
  })

  it('Given sad and at ease, should mirror each other across the vertical', () => {
    const sad = pointOnField(100, ANCHOR_THETA_BY_SLOT[4])
    const atEase = pointOnField(100, ANCHOR_THETA_BY_SLOT[1])
    expect(sad.y).toBeCloseTo(atEase.y, 6)
    expect(sad.x - FIELD_CENTRE.x).toBeCloseTo(FIELD_CENTRE.x - atEase.x, 6)
  })
})

describe('[isMoodSlot]', () => {
  it('Given a value outside zero through four, should refuse it', () => {
    expect(isMoodSlot(null)).toBe(false)
    expect(isMoodSlot(undefined)).toBe(false)
    expect(isMoodSlot(-1)).toBe(false)
    expect(isMoodSlot(5)).toBe(false)
    expect(isMoodSlot(2.5)).toBe(false)
  })

  it('Given each of the five slots, should accept it', () => {
    MOOD_SLOTS.forEach((slot) => expect(isMoodSlot(slot)).toBe(true))
  })
})

import { describe, expect, it } from 'vitest'
import { beadOpacity, clampSlot, scrubbedSlot, slotFromOffset } from './bead-scrub'

describe('[slotFromOffset]', () => {
  it('Given a tap inside the fourth 48 point cell, should select slot 3', () => {
    expect(slotFromOffset(150, 48, 5)).toBe(3)
  })

  it('Given a tap beyond either end of the track, should stay on the nearest bead', () => {
    expect(slotFromOffset(-12, 48, 5)).toBe(0)
    expect(slotFromOffset(400, 48, 5)).toBe(4)
  })
})

describe('[scrubbedSlot]', () => {
  it('Given a drag of 70 points to the right, should advance exactly one word', () => {
    expect(scrubbedSlot(1, 70, 70, 5)).toBe(2)
  })

  it('Given a drag shorter than half a step, should not move', () => {
    expect(scrubbedSlot(2, 30, 70, 5)).toBe(2)
  })

  it('Given a long drag to the left, should stop at the first word', () => {
    expect(scrubbedSlot(2, -900, 70, 5)).toBe(0)
  })
})

describe('[clampSlot]', () => {
  it('Given an out of range slot, should clamp it into the five words', () => {
    expect(clampSlot(9, 5)).toBe(4)
    expect(clampSlot(-3, 5)).toBe(0)
  })
})

describe('[beadOpacity]', () => {
  it('Given the selected bead, should be fully opaque', () => {
    expect(beadOpacity(2, 2, 0.55, 0.22)).toBe(1)
  })

  it('Given beads further away, should fall off by 0.55 per step down to the floor', () => {
    expect(beadOpacity(3, 2, 0.55, 0.22)).toBeCloseTo(0.45, 10)
    expect(beadOpacity(4, 2, 0.55, 0.22)).toBe(0.22)
  })
})

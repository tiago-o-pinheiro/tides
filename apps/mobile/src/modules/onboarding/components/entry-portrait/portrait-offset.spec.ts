import { describe, expect, it } from 'vitest'
import { PORTRAIT_SKY_SHARE, portraitOffset } from './portrait-offset'

const PORTRAIT_HEIGHT = 632
const SKY_BOTTOM = PORTRAIT_HEIGHT * PORTRAIT_SKY_SHARE

describe('[portraitOffset]', () => {
  it('Given the sky share, should hold 0.46 of the portrait', () => {
    expect(PORTRAIT_SKY_SHARE).toBe(0.46)
  })

  it('Given the text ends inside the sky, should bleed the portrait from y = 0', () => {
    expect(
      portraitOffset({ textBottom: SKY_BOTTOM - 25, portraitHeight: PORTRAIT_HEIGHT, gap: 24 }),
    ).toBe(0)
  })

  it('Given the text outgrows the sky, should move the portrait down by exactly the overflow', () => {
    expect(
      portraitOffset({ textBottom: SKY_BOTTOM + 7, portraitHeight: PORTRAIT_HEIGHT, gap: 24 }),
    ).toBeCloseTo(31)
  })
})

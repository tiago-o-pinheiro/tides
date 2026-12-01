import { describe, expect, it } from 'vitest'
import {
  MOOD_WORD_FAMILY_SLOT,
  ORB_FAMILY_ORDER,
  colors,
  dialGeometry,
  orbFamilyForWordSlot,
  orbGeometry,
} from './tokens'

describe('[orbGeometry]', () => {
  it('Given the app renderer, should keep the disc at 0.72 of the nominal size inside a 2x glow canvas', () => {
    expect(1 - orbGeometry.discInset * 2).toBeCloseTo(0.72, 10)
    expect(orbGeometry.glowSizeMultiplier).toBe(2)
    expect(dialGeometry.nominalOrbSize).toBe(224)
  })

  it('Given the disc shade, should keep its centre, radius and four stops', () => {
    expect(orbGeometry.shade).toMatchObject({ centreX: 0.38, centreY: 0.35, radius: 0.78 })
    expect(orbGeometry.shade.stops).toEqual([
      [0, 0],
      [35, 0.05],
      [65, 0.22],
      [100, 0.55],
    ])
  })

  it('Given the highlight, should keep its box and fade out by 70 percent', () => {
    expect(orbGeometry.highlight).toEqual({
      top: 0.14,
      left: 0.22,
      width: 0.32,
      height: 0.22,
      peakOpacity: 0.26,
      fadeOffsetPercent: 70,
    })
  })

  it('Given the dark glow, should keep its four stops', () => {
    expect(orbGeometry.glow.darkStops).toEqual([
      [0, 0.55],
      [22, 0.4],
      [50, 0.12],
      [100, 0],
    ])
  })

  it('Given the breath, should run a nine second cycle with a 0.70 still glow', () => {
    expect(orbGeometry.breath.cycleMs).toBe(9000)
    expect(orbGeometry.breath.halfCycleMs).toBe(4500)
    expect(orbGeometry.breath.discScale).toBe(0.02)
    expect(orbGeometry.breath.glowOpacity).toEqual({ min: 0.55, max: 0.85 })
    expect(orbGeometry.breath.glowOpacityStatic).toBeCloseTo(0.7, 10)
  })
})

describe('[dialGeometry]', () => {
  it('Given the bead track, should be 240 wide across five 48 point cells', () => {
    expect(dialGeometry.beadCount).toBe(5)
    expect(dialGeometry.beadCell).toBe(48)
    expect(dialGeometry.trackWidth).toBe(240)
  })

  it('Given the beads, should keep the 5, 7 and 12 sizes and the 70 point scrub step', () => {
    expect(dialGeometry.restingBeadSize).toBe(5)
    expect(dialGeometry.selectedBeadSize).toBe(7)
    expect(dialGeometry.haloSize).toBe(12)
    expect(dialGeometry.scrubStepPx).toBe(70)
  })

  it('Given the word slots, should map them through 4,3,2,0,1 onto the palette families', () => {
    expect(MOOD_WORD_FAMILY_SLOT).toEqual([4, 3, 2, 0, 1])
    expect(ORB_FAMILY_ORDER).toEqual(['tide', 'low', 'neutral', 'good', 'great'])
    expect([0, 1, 2, 3, 4].map(orbFamilyForWordSlot)).toEqual(['great', 'good', 'neutral', 'tide', 'low'])
  })

  it('Given the five families, should read their cores from the palette', () => {
    expect(colors.orb[orbFamilyForWordSlot(0)].core).toBe('#caa45e')
    expect(colors.orb[orbFamilyForWordSlot(2)].core).toBe('#a8b1b9')
    expect(colors.orb[orbFamilyForWordSlot(4)].core).toBe('#7b8a9a')
  })
})

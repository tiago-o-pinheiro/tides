import { describe, expect, it, vi } from 'vitest'

vi.mock('react-native-reanimated', () => ({ Easing: { bezier: () => (t: number) => t } }))

import { widget } from '@tides/styleguide'
import {
  litDiscRadius,
  litSideSign,
  remapPhaseToLitDisc,
  renderWaxing,
  softeningBands,
  terminatorSamplePhases,
  unclampedSofteningBands,
} from './moon-soft-geometry'

const crescentWidth = (illumination: number): number =>
  2 * Math.min(illumination, 1 - illumination)

const smoothstep = (u: number): number => u * u * (3 - 2 * u)

describe('[moon softening bands]', () => {
  it('Given any phase between the two degenerate branches, should leave at least 15% of the crescent at full opacity', () => {
    for (let illumination = 0.02; illumination <= 0.98; illumination += 0.01) {
      const bands = softeningBands(illumination)
      expect(bands.terminator + bands.limb).toBeLessThanOrEqual(
        0.85 * crescentWidth(illumination) + 1e-9,
      )
    }
  })

  it('Given a 4%-lit crescent, should clamp both bands to exactly the width the crescent can spare', () => {
    const bands = softeningBands(0.04)

    expect(bands.terminator).toBeCloseTo(0.04, 10)
    expect(bands.limb).toBeCloseTo(0.028, 10)
    expect(crescentWidth(0.04) - bands.terminator - bands.limb).toBeCloseTo(
      0.15 * crescentWidth(0.04),
      10,
    )
  })

  it('Given a phase wide enough for the flat bands, should stop clamping and hold the locked widths', () => {
    expect(softeningBands(0.5)).toEqual({ terminator: 0.14, limb: 0.1 })
    expect(softeningBands(0.28)).toEqual({ terminator: 0.14, limb: 0.1 })
  })

  it('Given the fully-lit branch, where no crescent is drawn, should not let an absent crescent clamp the limb', () => {
    expect(unclampedSofteningBands()).toEqual({ terminator: 0.14, limb: 0.1 })
  })
})

describe('[moon lit-disc remap]', () => {
  it('Given the enlarged disc, should hold the terminator exactly where the true-radius disc puts it', () => {
    const radius = 30
    const limb = 0.1
    const enlarged = litDiscRadius(radius, limb)

    for (const phase of [0.04, 0.28, 0.465, 0.5, 0.535, 0.73, 0.96]) {
      const onEnlarged = enlarged * Math.abs(1 - 2 * remapPhaseToLitDisc(phase, limb))
      expect(onEnlarged).toBeCloseTo(radius * Math.abs(1 - 2 * phase), 10)
    }
  })

  it('Given the limb band, should grow the lit disc by exactly half of it so the ramp straddles the true limb', () => {
    expect(litDiscRadius(30, 0.1)).toBeCloseTo(31.5, 10)
    expect(litDiscRadius(19, 0.1)).toBeCloseTo(19.95, 10)
  })
})

describe('[moon terminator samples]', () => {
  it('Given twelve steps, should span the terminator band symmetrically about the real phase, outermost first', () => {
    const samples = terminatorSamplePhases(0.3, 0.14)

    expect(samples).toHaveLength(12)
    expect(samples[0]).toBeCloseTo(0.3 + 0.035 * (2 * (11 / 12) - 1), 10)
    expect(samples[11]).toBeCloseTo(0.265, 10)
    for (let index = 1; index < samples.length; index += 1) {
      expect(samples[index]!).toBeLessThan(samples[index - 1]!)
    }
  })

  it('Given a phase near either pole, should clamp the samples inside the drawable range rather than emit 0 or 1', () => {
    for (const sample of terminatorSamplePhases(0.001, 0.14)) {
      expect(sample).toBeGreaterThanOrEqual(0.0005)
    }
    for (const sample of terminatorSamplePhases(0.999, 0.14)) {
      expect(sample).toBeLessThanOrEqual(0.9995)
    }
  })

  it('Given the twelve incremental alphas, should compound to a smoothstep profile that terminates at exactly 1', () => {
    let cumulative = 0
    widget.moonSoft.stepAlpha.forEach((alpha, index) => {
      cumulative += alpha * (1 - cumulative)
      const outwardness = 1 - (index + 1) / widget.moonSoft.steps
      expect(cumulative).toBeCloseTo(1 - smoothstep(outwardness), 3)
    })

    expect(cumulative).toBe(1)
    expect(widget.moonSoft.stepAlpha).toHaveLength(widget.moonSoft.steps)
  })
})

describe('[moon hemisphere]', () => {
  it('Given a southern latitude, should mirror the lit side; given a northern one, should leave it alone', () => {
    expect(renderWaxing(true, false)).toBe(true)
    expect(renderWaxing(true, true)).toBe(false)
    expect(renderWaxing(false, false)).toBe(false)
    expect(renderWaxing(false, true)).toBe(true)
  })

  it('Given the render-time waxing flag, should place the lit gradient on the matching limb', () => {
    expect(litSideSign(true)).toBe(1)
    expect(litSideSign(false)).toBe(-1)
  })
})

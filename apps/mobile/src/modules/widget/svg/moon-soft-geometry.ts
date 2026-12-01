import { widget } from '@tides/styleguide'

const { terminatorBand, limbBand, terminatorClamp, limbClamp, steps } = widget.moonSoft

const PHASE_SAMPLE_MIN = 0.0005
const PHASE_SAMPLE_MAX = 0.9995

export type MoonSofteningBands = { terminator: number; limb: number }

const clamp = (value: number, min: number, max: number): number =>
  Math.min(max, Math.max(min, value))

/**
 * Both bands are fractions of the disc radius, never fixed dp: the three glyph
 * sizes are one moon photographed at three scales, and optical defocus scales
 * with the image. The clamp keeps `terminator + limb <= 0.85 · crescentWidth`,
 * so at least 15% of every crescent reaches full opacity at every phase.
 */
export const softeningBands = (illumination: number): MoonSofteningBands => {
  const crescentWidth = 2 * Math.min(illumination, 1 - illumination)
  return {
    terminator: Math.min(terminatorBand, terminatorClamp * crescentWidth),
    limb: Math.min(limbBand, limbClamp * crescentWidth),
  }
}

/** No crescent is drawn on the fully-lit branch, so nothing needs protecting from the bands. */
export const unclampedSofteningBands = (): MoonSofteningBands => ({
  terminator: terminatorBand,
  limb: limbBand,
})

/**
 * The mask can only subtract, so a limb ramp built on a disc of radius `r` would
 * run entirely inward and read ~4% small. The lit layers are built on a slightly
 * enlarged disc so the ramp straddles the true limb instead.
 */
export const litDiscRadius = (radius: number, limb: number): number => radius * (1 + limb / 2)

/**
 * Keeps the terminator where physics puts it after the disc is enlarged:
 * `litDiscRadius · |1 − 2·remapped| ≡ radius · |1 − 2·phase|`, exactly, on both
 * sides of 0.5.
 */
export const remapPhaseToLitDisc = (phase: number, limb: number): number =>
  0.5 + (phase - 0.5) / (1 + limb / 2)

/**
 * Twelve neighbouring phases, outermost first. The contours are not an
 * approximation of the terminator's ellipse family — they are that family,
 * sampled either side of the real phase.
 */
export const terminatorSamplePhases = (
  illumination: number,
  terminator: number,
): readonly number[] => {
  const halfSpan = terminator / 4
  return Array.from({ length: steps }, (_, index) => {
    const outwardness = 1 - (index + 1) / steps
    return clamp(
      illumination + halfSpan * (2 * outwardness - 1),
      PHASE_SAMPLE_MIN,
      PHASE_SAMPLE_MAX,
    )
  })
}

/**
 * The one place the hemisphere enters the glyph. Never derived from locale:
 * `pt-br` maps to both hemispheres and `es` to a dozen countries on both sides.
 */
export const renderWaxing = (waxing: boolean, southern: boolean): boolean => waxing !== southern

export const litSideSign = (renderedWaxing: boolean): number => (renderedWaxing ? 1 : -1)

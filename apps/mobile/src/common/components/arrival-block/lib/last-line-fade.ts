import { sizes } from '@tides/styleguide'

const SOLID_UNTIL = sizes.arrival.lastLineSolidUntil
const GONE_AT = sizes.arrival.lastLineGoneAt

/**
 * The mask's behaviour, reproduced per word: full body ink up to 46% of the line,
 * a linear falloff to 94%, then alpha 0 — still occupying its width, so the line's
 * centring and the dissolve's shape survive.
 */
export const lastLineMul = (u: number): number => {
  const ramp = (GONE_AT - u) / (GONE_AT - SOLID_UNTIL)
  if (ramp < 0) return 0
  if (ramp > 1) return 1
  return ramp
}

/**
 * Which rendered line dissolves — measured from the UNCLAMPED ghost, so a body that
 * exactly fills the clamp is not faded. The fade must appear only when the sentence
 * genuinely continues.
 */
export const fadeIndex = (measuredLineCount: number, maxLines: number): number =>
  measuredLineCount > maxLines ? maxLines - 1 : -1

import { opacity, sizes } from '@tides/styleguide'

const FLOOR = opacity.wait.floor
const PEAK = opacity.wait.peak
const OFFSET = sizes.sweep.offset
const TRAVEL = sizes.sweep.travel
const HALF_WIDTH = sizes.sweep.bandHalfWidth

/**
 * The CSS `background-clip:text` gradient, solved in closed form: a point at
 * fraction `u` along the line sits at gradient coordinate `(u + 0.02p)/3`, and
 * with `p = 130 - 160phi` the whole thing collapses to a triangular ridge 0.96
 * line-widths wide whose peak crosses the line as `phi` runs 0 to 1.
 */
export const alphaAt = (u: number, phi: number): number => {
  'worklet'
  const distance = Math.abs(u + OFFSET - TRAVEL * phi)
  const ridge = Math.max(0, 1 - distance / HALF_WIDTH)
  return FLOOR + (PEAK - FLOOR) * ridge
}

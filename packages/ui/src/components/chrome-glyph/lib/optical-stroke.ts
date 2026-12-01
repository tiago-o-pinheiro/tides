const STROKE_AT_REGULAR_SIZE = 1.5
const STROKE_AT_SMALL_SIZE = 1.7
const STROKE_AT_TINY_SIZE = 1.9

const REGULAR_SIZE_FROM = 18
const SMALL_SIZE_FROM = 14

export const opticalStroke = (size: number): number => {
  if (size >= REGULAR_SIZE_FROM) {
    return STROKE_AT_REGULAR_SIZE
  }
  if (size >= SMALL_SIZE_FROM) {
    return STROKE_AT_SMALL_SIZE
  }
  return STROKE_AT_TINY_SIZE
}

export type UnanimousSide = 'above' | 'below'

export const unanimousSide = (values: readonly number[], reference: number, minGap = 0): UnanimousSide | null => {
  if (values.length === 0) return null
  if (values.every((value) => value > reference && value - reference >= minGap)) return 'above'
  if (values.every((value) => value < reference && reference - value >= minGap)) return 'below'
  return null
}

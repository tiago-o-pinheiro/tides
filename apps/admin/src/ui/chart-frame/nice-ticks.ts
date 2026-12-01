const NICE_STEPS = [1, 2, 2.5, 5, 10]

export const niceTicks = (max: number, intervals: number): number[] => {
  if (!(max > 0) || intervals < 1) return [0]
  const rough = max / intervals
  const magnitude = 10 ** Math.floor(Math.log10(rough))
  const step = (NICE_STEPS.find((candidate) => candidate * magnitude >= rough) ?? 10) * magnitude
  const count = Math.ceil(max / step - Number.EPSILON * intervals)
  return Array.from({ length: count + 1 }, (_, index) => Number((index * step).toPrecision(12)))
}

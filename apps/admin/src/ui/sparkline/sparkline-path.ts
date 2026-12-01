export const SPARKLINE_VIEW_WIDTH = 100
export const SPARKLINE_VIEW_HEIGHT = 28

const round2 = (value: number): number => Math.round(value * 100) / 100

export const sparklinePath = (values: readonly number[]): string => {
  if (values.length === 0) return ''
  const max = Math.max(...values)
  const min = Math.min(...values)
  const span = max - min
  const step = values.length === 1 ? 0 : SPARKLINE_VIEW_WIDTH / (values.length - 1)
  return values
    .map((value, index) => {
      const x = round2(index * step)
      const y = round2(span === 0 ? SPARKLINE_VIEW_HEIGHT / 2 : SPARKLINE_VIEW_HEIGHT - ((value - min) / span) * SPARKLINE_VIEW_HEIGHT)
      return `${index === 0 ? 'M' : 'L'}${x},${y}`
    })
    .join(' ')
}

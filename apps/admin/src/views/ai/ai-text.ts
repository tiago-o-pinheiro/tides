import { formatUsd } from '../../core/format'

const oneDecimal = new Intl.NumberFormat('en-GB', { maximumFractionDigits: 1 })

const SMALL_USD = 0.01
const SMALL_USD_DIGITS = 2

export const formatSmallUsd = (value: number): string =>
  value > 0 && value < SMALL_USD ? `$${value.toPrecision(SMALL_USD_DIGITS)}` : formatUsd(value)

export const formatShareValue = (value: number): string => oneDecimal.format(value)

export const unpricedNote = (models: readonly string[]): string | null => {
  if (models.length === 0) return null
  const names = models.join(', ')
  return models.length === 1
    ? `Not priced: ${names}. Its calls are counted, its spend is left out.`
    : `Not priced: ${names}. Their calls are counted, their spend is left out.`
}

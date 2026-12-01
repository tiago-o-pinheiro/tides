import { describe, expect, it } from 'vitest'
import { PRICES_AS_OF, SPEND_BASIS, spendUsd } from './_ai-prices'

describe('[ai prices]', () => {
  it('Given a priced model, should charge input and output tokens at their own per-million rates', () => {
    expect(spendUsd('gpt-4.1-mini', 1_000_000, 1_000_000)).toBe(2)
    expect(spendUsd('gpt-4.1', 3000, 900)).toBe(0.0132)
    expect(spendUsd('gpt-4o-mini', 9000, 2000)).toBe(0.00255)
  })

  it('Given a model with no price, should return null rather than zero', () => {
    expect(spendUsd('gpt-4o', 9000, 2000)).toBeNull()
    expect(spendUsd('vendor/unpriced-model', 0, 0)).toBeNull()
  })

  it('Given the price table, should carry the date the prices were read and say cached input is not discounted', () => {
    expect(PRICES_AS_OF).toBe('2026-10-19')
    expect(SPEND_BASIS).toBe('list-price-without-cache-discount')
  })
})

import { describe, expect, it } from 'vitest'
import { shortenLabel } from './shorten-label'

describe('[shortenLabel]', () => {
  it('Given a short label, should keep it whole', () => {
    expect(shortenLabel('Whether the lease gets renewed')).toBe('Whether the lease gets renewed')
  })

  it('Given a long label, should cut it to one line with a tail ellipsis and no trailing space', () => {
    const shortened = shortenLabel('Whether the lease on the studio gets renewed before the winter')

    expect(shortened.endsWith('…')).toBe(true)
    expect(shortened).not.toMatch(/\s…$/)
    expect(shortened.length).toBeLessThanOrEqual(32)
  })
})

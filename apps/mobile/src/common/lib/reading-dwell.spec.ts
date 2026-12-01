import { describe, expect, it } from 'vitest'
import { computeVisibleMs } from './reading-dwell'

describe('[computeVisibleMs]', () => {
  it('Given a short line, should hold for the floor of 2.2s', () => {
    expect(computeVisibleMs(5)).toBe(2200)
  })

  it('Given the English saved line, should hold for about 2.7s', () => {
    expect(computeVisibleMs('Your dream is saved in Journey.'.length)).toBe(2668)
  })

  it('Given a long line, should never hold past 4.8s', () => {
    expect(computeVisibleMs(400)).toBe(4800)
  })
})

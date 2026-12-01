import { describe, expect, it } from 'vitest'
import { partialSpearman } from './partial-spearman'
import { spearman } from './spearman'
import { createSeededRng, type SeededRng } from './seeded-rng'

const gaussianish = (rng: SeededRng): number => rng.next() + rng.next() + rng.next() - 1.5

describe('[partialSpearman]', () => {
  it('Given a confounder that fully explains the correlation, should collapse to ~0', () => {
    const rng = createSeededRng('confound')
    const z = Array.from({ length: 80 }, (_, i) => i + rng.next())
    const x = z.map((zi) => zi * 2 + (rng.next() - 0.5) * 0.01)
    const y = z.map((zi) => zi * -3 + (rng.next() - 0.5) * 0.01)
    const raw = spearman(x, y)
    expect(Math.abs(raw!)).toBeGreaterThan(0.9)
    const partial = partialSpearman(x, y, z)
    expect(Math.abs(partial!)).toBeLessThan(0.2)
  })

  it('Given a genuine relation independent of the control, should survive partialling', () => {
    const rng = createSeededRng('genuine')
    const z = Array.from({ length: 80 }, () => rng.next())
    const x = Array.from({ length: 80 }, (_, i) => i + rng.next() * 0.1)
    const y = x.map((xi) => xi * 0.9 + (rng.next() - 0.5) * 0.5)
    const partial = partialSpearman(x, y, z)
    expect(partial).toBeGreaterThan(0.6)
  })

  it('Given a two-column circular control, should accept a sin/cos pair', () => {
    const rng = createSeededRng('circular-control')
    const theta = Array.from({ length: 90 }, () => rng.next() * Math.PI * 2)
    const sin = theta.map((t) => Math.sin(t))
    const cos = theta.map((t) => Math.cos(t))
    const x = theta.map((t) => Math.cos(t) + (rng.next() - 0.5) * 0.01)
    const y = theta.map((t) => Math.cos(t) * -1 + (rng.next() - 0.5) * 0.01)
    const partial = partialSpearman(x, y, { sin, cos })
    expect(Math.abs(partial!)).toBeLessThan(0.3)
  })

  it('Given a short-window circular control where sin rises and cos falls monotonically, should not go singular', () => {
    const rng = createSeededRng('short-window-season')
    const theta = Array.from({ length: 60 }, (_, i) => (i / 365.25) * Math.PI * 2)
    const sin = theta.map((t) => Math.sin(t))
    const cos = theta.map((t) => Math.cos(t))
    const x = Array.from({ length: 60 }, () => gaussianish(rng))
    const y = x.map((xi) => xi * 1.2 + gaussianish(rng) * 0.3)
    const partial = partialSpearman(x, y, { sin, cos })
    expect(partial).not.toBeNull()
    expect(partial!).toBeGreaterThan(0.7)
  })

  it('Given too few points for the control size, should return null', () => {
    expect(partialSpearman([1, 2, 3], [3, 2, 1], [1, 1, 1])).toBeNull()
  })

  it('Given mismatched lengths, should return null', () => {
    expect(partialSpearman([1, 2, 3, 4, 5], [1, 2, 3], [1, 2, 3, 4, 5])).toBeNull()
  })
})

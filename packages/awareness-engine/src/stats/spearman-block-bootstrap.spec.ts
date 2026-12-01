import { describe, expect, it } from 'vitest'
import { movingBlockBootstrap } from './moving-block-bootstrap'
import { createSeededRng } from './seeded-rng'
import { spearman } from './spearman'
import { spearmanBlockBootstrap } from './spearman-block-bootstrap'

type Shape = 'float' | 'ties' | 'constant'

const draw = (shape: Shape, n: number, rng: ReturnType<typeof createSeededRng>): number[] => {
  if (shape === 'constant') return Array.from({ length: n }, () => 2)
  if (shape === 'ties') return Array.from({ length: n }, () => rng.nextInt(5))
  return Array.from({ length: n }, () => rng.next() * 10 - 5)
}

const SIZES = [2, 5, 13, 14, 20, 36, 48, 75, 120, 200]
const SHAPES: Shape[] = ['float', 'ties', 'constant']
const BLOCK_LENGTHS: (number | undefined)[] = [undefined, 7, 10, 14, 18, 24]

describe('[spearmanBlockBootstrap]', () => {
  it('Given seeded random inputs, should equal movingBlockBootstrap and leave the rng in the same state', () => {
    let cases = 0
    for (const n of SIZES) {
      for (const predictorShape of SHAPES) {
        for (const outcomeShape of SHAPES) {
          for (const blockLength of BLOCK_LENGTHS) {
            const dataRng = createSeededRng(`data:${n}:${predictorShape}:${outcomeShape}:${blockLength}`)
            const predictor = draw(predictorShape, n, dataRng)
            const outcome = draw(outcomeShape, n, dataRng)
            const seed = `rng:${cases}`
            const legacyRng = createSeededRng(seed)
            const fastRng = createSeededRng(seed)
            const legacy = movingBlockBootstrap(predictor, outcome, spearman, legacyRng, 60, blockLength)
            const fast = spearmanBlockBootstrap(predictor, outcome, fastRng, 60, blockLength)
            expect(fast).toStrictEqual(legacy)
            expect([fastRng.next(), fastRng.next()]).toEqual([legacyRng.next(), legacyRng.next()])
            cases++
          }
        }
      }
    }
    expect(cases).toBeGreaterThanOrEqual(300)
  })

  it('Given the default 1000 resamples, should equal movingBlockBootstrap', () => {
    const dataRng = createSeededRng('full')
    const predictor = draw('ties', 90, dataRng)
    const outcome = predictor.map((value) => value + dataRng.next() * 3)
    const legacy = movingBlockBootstrap(predictor, outcome, spearman, createSeededRng('s'))
    expect(spearmanBlockBootstrap(predictor, outcome, createSeededRng('s'))).toStrictEqual(legacy)
    expect(legacy).not.toBeNull()
  })

  it('Given mismatched lengths, should return null without drawing', () => {
    const rng = createSeededRng('mismatch')
    const probe = createSeededRng('mismatch')
    expect(spearmanBlockBootstrap([1, 2, 3], [1, 2], rng)).toBeNull()
    expect(rng.next()).toBe(probe.next())
  })

  it('Given fewer than two blocks of data, should return null', () => {
    const values = Array.from({ length: 13 }, (_, index) => index)
    expect(spearmanBlockBootstrap(values, values, createSeededRng('short'), 100, 7)).toBeNull()
  })
})

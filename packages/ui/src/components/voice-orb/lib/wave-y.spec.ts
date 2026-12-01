import { readFileSync } from 'node:fs'
import { describe, expect, it, vi } from 'vitest'

vi.mock('react-native-reanimated', () => ({ Easing: { bezier: () => () => 0 } }))

import { TIDE_LINE_EXTENTS, TIDE_LINE_SAMPLES, voiceMotion } from '@tides/styleguide'
import { restPolyline, waveY, wavePolyline } from './wave-y'

const lineAt = (index: number, x: number, smoothed: number, cycles: number): number | null => {
  const samples = TIDE_LINE_SAMPLES[index] ?? []
  for (let k = 0; k < samples.length - 1; k += 1) {
    const a = samples[k] as readonly [number, number]
    const b = samples[k + 1] as readonly [number, number]
    if (x >= a[0] && x <= b[0]) {
      const t = b[0] === a[0] ? 0 : (x - a[0]) / (b[0] - a[0])
      const baseY = a[1] + t * (b[1] - a[1])
      return waveY({
        x,
        baseY,
        x0: TIDE_LINE_EXTENTS[index]?.[0] ?? 0,
        x1: TIDE_LINE_EXTENTS[index]?.[1] ?? 1,
        smoothed,
        cycles,
        weight: voiceMotion.lineWeights[index] ?? 1,
        phaseOffset: index * voiceMotion.linePhaseStep,
      })
    }
  }
  return null
}

describe('[voice orb waves]', () => {
  it('Given full voice at every phase and x, should keep neighbouring lines at least 0.8 units apart', () => {
    let narrowest = Infinity
    for (let cycles = 0; cycles <= 1; cycles += 0.01) {
      for (let index = 0; index < 3; index += 1) {
        const from = Math.max(TIDE_LINE_EXTENTS[index]?.[0] ?? 0, TIDE_LINE_EXTENTS[index + 1]?.[0] ?? 0)
        const to = Math.min(TIDE_LINE_EXTENTS[index]?.[1] ?? 0, TIDE_LINE_EXTENTS[index + 1]?.[1] ?? 0)
        for (let x = from; x <= to; x += 0.25) {
          const upper = lineAt(index, x, 1, cycles)
          const lower = lineAt(index + 1, x, 1, cycles)
          if (upper === null || lower === null) continue
          narrowest = Math.min(narrowest, lower - upper)
        }
      }
    }
    expect(narrowest).toBeGreaterThanOrEqual(0.8)
  })

  it('Given level zero, should draw the mark within 0.05 units', () => {
    TIDE_LINE_SAMPLES.forEach((samples, index) => {
      samples.forEach(([x, baseY]) => {
        const y = waveY({
          x,
          baseY,
          x0: TIDE_LINE_EXTENTS[index]?.[0] ?? 0,
          x1: TIDE_LINE_EXTENTS[index]?.[1] ?? 1,
          smoothed: 0,
          cycles: 0.37,
          weight: 1,
          phaseOffset: 0,
        })
        expect(Math.abs(y - baseY)).toBeLessThan(0.05)
      })
    })
  })

  it('Given any voice, should pin both ends of every line', () => {
    TIDE_LINE_SAMPLES.forEach((samples, index) => {
      const first = samples[0] as readonly [number, number]
      const last = samples[samples.length - 1] as readonly [number, number]
      for (const [x, baseY] of [first, last]) {
        const y = waveY({
          x,
          baseY,
          x0: TIDE_LINE_EXTENTS[index]?.[0] ?? 0,
          x1: TIDE_LINE_EXTENTS[index]?.[1] ?? 1,
          smoothed: 1,
          cycles: 0.2,
          weight: 1,
          phaseOffset: 0,
        })
        expect(Math.abs(y - baseY)).toBeLessThan(1e-6)
      }
    })
  })

  it('Given the rest and the full-voice polylines, should hold one point per sample', () => {
    const samples = TIDE_LINE_SAMPLES[1] as readonly (readonly [number, number])[]
    const line = { x0: TIDE_LINE_EXTENTS[1]?.[0] ?? 0, x1: TIDE_LINE_EXTENTS[1]?.[1] ?? 1, weight: 1, phaseOffset: 0 }

    expect(restPolyline(samples).split(' L').length).toBe(samples.length)
    expect(wavePolyline(samples, line, 1, 0).split(' L').length).toBe(samples.length)
  })

  it('Given the inlined animated-props body, should draw the same points as the tested formula', () => {
    const source = readFileSync(new URL('../orb-line/path-line/path-line.tsx', import.meta.url).pathname, 'utf-8')
    const start = source.indexOf('useAnimatedProps(() => {\n    let d')
    const bodyStart = source.indexOf('{', start + 'useAnimatedProps(() => '.length)
    let depth = 0
    let end = bodyStart
    for (; end < source.length; end += 1) {
      if (source[end] === '{') depth += 1
      if (source[end] === '}') {
        depth -= 1
        if (depth === 0) break
      }
    }
    const body = source.slice(bodyStart + 1, end).replace(/ as number/g, '')
    const run = new Function('xs', 'ys', 'x0', 'x1', 'weight', 'phaseOffset', 'cycles', 'smoothed', 'voiceMotion', 'restInk', 'peakInk', 'strokeWidth', body) as (
      ...args: unknown[]
    ) => { d: string; strokeOpacity: number; strokeWidth: number }

    const index = 2
    const samples = TIDE_LINE_SAMPLES[index] as readonly (readonly [number, number])[]
    const x0 = TIDE_LINE_EXTENTS[index]?.[0] ?? 0
    const x1 = TIDE_LINE_EXTENTS[index]?.[1] ?? 1
    const weight = voiceMotion.lineWeights[index] ?? 1
    const phaseOffset = index * voiceMotion.linePhaseStep
    const { d, strokeOpacity, strokeWidth } = run(
      samples.map((p) => p[0]),
      samples.map((p) => p[1]),
      x0,
      x1,
      weight,
      phaseOffset,
      { value: 0.31 },
      { value: 0.64 },
      voiceMotion,
      0.2,
      0.62,
      1,
    )
    const expected = wavePolyline(samples, { x0, x1, weight, phaseOffset }, 0.64, 0.31)
    const numbers = (text: string) => (text.match(/-?\d+\.\d+/g) ?? []).map(Number)
    expect(numbers(d)).toEqual(numbers(expected))
    expect(strokeOpacity).toBeCloseTo(0.2 + (0.62 - 0.2) * 0.64)
    expect(strokeWidth).toBeCloseTo(1 * (1 + voiceMotion.lineSwell * 0.64))
  })
})

describe('[voice orb tokens]', () => {
  it.each(['../orb-halo/orb-halo.tsx', '../orb-disc/orb-disc.tsx'])('Given %s, should read every alpha from the voice tokens and hold no alpha literal of its own', (path) => {
    const source = readFileSync(new URL(path, import.meta.url).pathname, 'utf-8')

    expect(source).not.toMatch(/const [A-Z_]*ALPHA = /)
    expect(source).not.toMatch(/(stopOpacity|alpha\([^)]*,)\s*\{?\s*0\.\d/)
  })

  it('Given the halo peak, should top out at the press rung of the sage ladder', () => {
    expect(voiceMotion.haloPeak).toBe(0.46)
  })
})

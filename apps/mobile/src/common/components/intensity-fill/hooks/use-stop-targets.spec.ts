import { describe, expect, it, vi } from 'vitest'

vi.mock('react-native-reanimated', () => ({
  useAnimatedProps: () => ({}),
  useSharedValue: <T,>(value: T) => ({ value }),
  withTiming: <T,>(value: T) => value,
  Easing: { bezier: () => (progress: number) => progress },
}))

import { stopTargetsFor, tickCentersFor, tickSpacingFor, wordBoxesFor } from './use-stop-targets'
import { WAVE_W, xAt } from './use-wave-morph'

const STOPS = 5

const tickCenterOn = (waveWidth: number, index: number) => {
  const scale = Math.min(waveWidth / WAVE_W, 1)
  return (waveWidth - WAVE_W * scale) / 2 + xAt(index, STOPS) * scale
}

describe('[stopTargetsFor]', () => {
  it('Given the wave not laid out yet, should offer no targets', () => {
    expect(stopTargetsFor(0, STOPS)).toEqual([])
  })

  it.each([312, 320, 360])(
    'Given a wave %d wide, should tile its whole width with one target per stop, each holding its own tick',
    (waveWidth) => {
      const targets = stopTargetsFor(waveWidth, STOPS)

      expect(targets).toHaveLength(STOPS)
      expect(targets[0]!.left).toBe(0)
      const last = targets[STOPS - 1]!
      expect(last.left + last.width).toBeCloseTo(waveWidth)
      targets.forEach((target, index) => {
        if (index > 0) {
          const previous = targets[index - 1]!
          expect(target.left).toBeCloseTo(previous.left + previous.width)
        }
        const center = tickCenterOn(waveWidth, index)
        expect(center).toBeGreaterThan(target.left)
        expect(center).toBeLessThan(target.left + target.width)
      })
    },
  )

  it('Given a wave wider than the drawing, should follow the centred drawing rather than the box', () => {
    const [, second] = stopTargetsFor(360, STOPS)

    expect(second!.left).toBeCloseTo(20 + (24 + 92) / 2)
    expect(second!.width).toBeCloseTo(68)
  })

  it('Given a wave narrower than the drawing, should scale with it', () => {
    const [, second] = stopTargetsFor(WAVE_W / 2, STOPS)

    expect(second!.left).toBeCloseTo((24 + 92) / 4)
    expect(second!.width).toBeCloseTo(34)
  })
})

describe('[tickCentersFor]', () => {
  it('Given the wave not laid out yet, should place no ticks', () => {
    expect(tickCentersFor(0, STOPS)).toEqual([])
  })

  it.each([312, 320, 360])('Given a wave %d wide, should sit on the drawn ticks', (waveWidth) => {
    tickCentersFor(waveWidth, STOPS).forEach((center, index) => {
      expect(center).toBeCloseTo(tickCenterOn(waveWidth, index))
    })
  })
})

describe('[wordBoxesFor]', () => {
  it('Given a wave wider than the drawing, should space the ticks at the drawing step', () => {
    expect(tickSpacingFor(360, STOPS)).toBeCloseTo((WAVE_W - 48) / (STOPS - 1))
  })

  it('Given a wave narrower than the drawing, should scale the step with it', () => {
    expect(tickSpacingFor(WAVE_W / 2, STOPS)).toBeCloseTo((WAVE_W - 48) / (STOPS - 1) / 2)
  })

  it.each([312, 360])('Given a wave %d wide, should give each word a box two steps wide centred on its tick', (waveWidth) => {
    const step = tickSpacingFor(waveWidth, STOPS)

    wordBoxesFor(waveWidth, STOPS).forEach((box, index) => {
      expect(box.width).toBeCloseTo(2 * step)
      expect(box.left + box.width / 2).toBeCloseTo(tickCenterOn(waveWidth, index))
    })
  })
})

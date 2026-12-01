import { voiceMotion } from '@tides/styleguide'

const TAPER_FROM_X = 3
const TAPER_SPAN = 58

export type WaveInput = {
  x: number
  baseY: number
  x0: number
  x1: number
  smoothed: number
  cycles: number
  weight: number
  phaseOffset: number
}

export const waveY = ({ x, baseY, x0, x1, smoothed, cycles, weight, phaseOffset }: WaveInput): number => {
  const u = (x - x0) / (x1 - x0)
  const taper = Math.pow(Math.sin(Math.PI * u), 2)
  const wave = Math.sin(2 * Math.PI * ((voiceMotion.lineFrequency * (x - TAPER_FROM_X)) / TAPER_SPAN + cycles + phaseOffset))
  return baseY + voiceMotion.amplitude * smoothed * weight * taper * wave
}

export const wavePolyline = (
  points: readonly (readonly [number, number])[],
  line: Pick<WaveInput, 'x0' | 'x1' | 'weight' | 'phaseOffset'>,
  smoothed: number,
  cycles: number,
): string =>
  points
    .map(([x, baseY], index) => {
      const y = waveY({ x, baseY, smoothed, cycles, ...line })
      return `${index === 0 ? 'M' : 'L'}${x.toFixed(2)} ${y.toFixed(2)}`
    })
    .join(' ')

export const restPolyline = (points: readonly (readonly [number, number])[]): string =>
  points.map(([x, y], index) => `${index === 0 ? 'M' : 'L'}${x.toFixed(2)} ${y.toFixed(2)}`).join(' ')

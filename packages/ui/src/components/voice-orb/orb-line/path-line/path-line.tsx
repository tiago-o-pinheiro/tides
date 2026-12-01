import { useMemo } from 'react'
import { useAnimatedProps } from 'react-native-reanimated'
import { TIDE_LINE_EXTENTS, TIDE_LINE_SAMPLES, voiceMotion } from '@tides/styleguide'
import { getAnimatedPath } from '../../lib/animated-svg'
import { type OrbLineShapeProps } from '../orb-line.types'

export const PathLine = ({ index, smoothed, cycles, stroke, restInk, peakInk, strokeWidth }: OrbLineShapeProps) => {
  const AnimatedPath = getAnimatedPath()
  const samples = TIDE_LINE_SAMPLES[index] ?? []
  const xs = useMemo(() => samples.map((point) => point[0]), [samples])
  const ys = useMemo(() => samples.map((point) => point[1]), [samples])
  const x0 = TIDE_LINE_EXTENTS[index]?.[0] ?? 0
  const x1 = TIDE_LINE_EXTENTS[index]?.[1] ?? 1
  const weight = voiceMotion.lineWeights[index] ?? 1
  const phaseOffset = index * voiceMotion.linePhaseStep

  const animatedProps = useAnimatedProps(() => {
    let d = ''
    for (let k = 0; k < xs.length; k++) {
      const x = xs[k] as number
      const u = (x - x0) / (x1 - x0)
      const taper = Math.pow(Math.sin(Math.PI * u), 2)
      const wave = Math.sin(2 * Math.PI * ((voiceMotion.lineFrequency * (x - 3)) / 58 + cycles.value + phaseOffset))
      const y = (ys[k] as number) + voiceMotion.amplitude * smoothed.value * weight * taper * wave
      d += (k === 0 ? 'M' : 'L') + x.toFixed(2) + ' ' + y.toFixed(2) + ' '
    }
    return {
      d,
      strokeOpacity: restInk + (peakInk - restInk) * smoothed.value,
      strokeWidth: strokeWidth * (1 + voiceMotion.lineSwell * smoothed.value),
    }
  })

  return (
    <AnimatedPath
      animatedProps={animatedProps}
      fill="none"
      stroke={stroke}
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  )
}

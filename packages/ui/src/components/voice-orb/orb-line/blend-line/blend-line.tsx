import { useMemo } from 'react'
import { useAnimatedProps } from 'react-native-reanimated'
import { TIDE_LINE_EXTENTS, TIDE_LINE_SAMPLES, voiceMotion } from '@tides/styleguide'
import { alpha } from '@tides/utils'
import { getAnimatedPath } from '../../lib/animated-svg'
import { restPolyline, wavePolyline } from '../../lib/wave-y'
import { type OrbLineShapeProps } from '../orb-line.types'

export const BlendLine = ({ index, smoothed, stroke, restInk, strokeWidth }: Omit<OrbLineShapeProps, 'cycles'>) => {
  const AnimatedPath = getAnimatedPath()
  const samples = TIDE_LINE_SAMPLES[index] ?? []
  const rest = useMemo(() => restPolyline(samples), [samples])
  const full = useMemo(
    () =>
      wavePolyline(
        samples,
        {
          x0: TIDE_LINE_EXTENTS[index]?.[0] ?? 0,
          x1: TIDE_LINE_EXTENTS[index]?.[1] ?? 1,
          weight: voiceMotion.lineWeights[index] ?? 1,
          phaseOffset: index * voiceMotion.linePhaseStep,
        },
        1,
        0,
      ),
    [samples, index],
  )
  const restProps = useAnimatedProps(() => ({
    opacity: 1 - Math.min(1, smoothed.value * voiceMotion.fallbackBlendGain),
  }))
  const fullProps = useAnimatedProps(() => ({
    opacity: Math.min(1, smoothed.value * voiceMotion.fallbackBlendGain),
  }))

  return (
    <>
      <AnimatedPath
        animatedProps={restProps}
        d={rest}
        fill="none"
        stroke={alpha(stroke, restInk)}
        strokeWidth={strokeWidth}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <AnimatedPath
        animatedProps={fullProps}
        d={full}
        fill="none"
        stroke={alpha(stroke, restInk)}
        strokeWidth={strokeWidth}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </>
  )
}

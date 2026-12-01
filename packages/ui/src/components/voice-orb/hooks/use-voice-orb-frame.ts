import { useEffect } from 'react'
import { type SharedValue, useFrameCallback, useSharedValue } from 'react-native-reanimated'
import { voiceMotion } from '@tides/styleguide'

export type VoiceOrbPhase = 'idle' | 'listening' | 'writing' | 'disabled'

type UseVoiceOrbFrameArgs = {
  phase: VoiceOrbPhase
  level: SharedValue<number>
  reduceMotion: boolean
}

const SETTLE_TAIL_MS = 100

export const useVoiceOrbFrame = ({ phase, level, reduceMotion }: UseVoiceOrbFrameArgs) => {
  const smoothed = useSharedValue(0)
  const cycles = useSharedValue(0)
  const quietMs = useSharedValue(0)
  const settleElapsed = useSharedValue(-1)
  const settleFrom = useSharedValue(0)
  const clock = useSharedValue(0)
  const listening = useSharedValue(0)
  const reduced = useSharedValue(0)

  const frame = useFrameCallback((info) => {
    const dt = Math.min(info.timeSincePreviousFrame ?? 16, 64)
    clock.value += dt
    const raw = Math.min(Math.max(level.value, 0), 1)
    const voice = raw < voiceMotion.gate ? 0 : Math.pow((raw - voiceMotion.gate) / (1 - voiceMotion.gate), voiceMotion.gamma)
    const floor =
      reduced.value === 1
        ? voiceMotion.reducedFloor
        : voiceMotion.breathBase + voiceMotion.breathDepth * Math.sin((2 * Math.PI * clock.value) / voiceMotion.breathCycle)
    const target = listening.value === 1 ? Math.max(voice, floor) : 0
    if (target > 0) {
      quietMs.value = 0
      settleElapsed.value = -1
    } else {
      quietMs.value += dt
    }
    if (target > 0 || quietMs.value < voiceMotion.silenceHold) {
      const rising = target > smoothed.value
      const tau =
        reduced.value === 1
          ? rising
            ? voiceMotion.reducedRiseTau
            : voiceMotion.reducedFallTau
          : rising
            ? voiceMotion.riseTau
            : voiceMotion.fallTau
      smoothed.value += (target - smoothed.value) * (1 - Math.exp(-dt / tau))
    } else {
      if (settleElapsed.value < 0) {
        settleElapsed.value = 0
        settleFrom.value = smoothed.value
      }
      settleElapsed.value += dt
      const progress = Math.min(settleElapsed.value / voiceMotion.settle, 1)
      smoothed.value = settleFrom.value * Math.pow(1 - progress, 3)
    }
    if (reduced.value === 0 && listening.value === 1 && smoothed.value > 0) {
      cycles.value += (dt / 1000) * (voiceMotion.driftBase + voiceMotion.driftPerLevel * smoothed.value)
    }
  }, false)

  useEffect(() => {
    listening.value = phase === 'listening' ? 1 : 0
  }, [phase, listening])

  useEffect(() => {
    reduced.value = reduceMotion ? 1 : 0
  }, [reduceMotion, reduced])

  useEffect(() => {
    if (phase === 'listening' || phase === 'writing') {
      frame.setActive(true)
      return undefined
    }
    const timer = setTimeout(() => frame.setActive(false), voiceMotion.silenceHold + voiceMotion.settle + SETTLE_TAIL_MS)
    return () => clearTimeout(timer)
  }, [phase, frame])

  useEffect(
    () => () => {
      frame.setActive(false)
      smoothed.value = 0
      cycles.value = 0
    },
    [frame, smoothed, cycles],
  )

  return { smoothed, cycles } as const
}

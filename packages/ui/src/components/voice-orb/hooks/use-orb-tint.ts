import { useEffect } from 'react'
import { interpolateColor, useAnimatedProps, useSharedValue, withTiming } from 'react-native-reanimated'
import { easing, voiceMotion } from '@tides/styleguide'
import { useTheme } from '../../../hooks/use-theme'
import { type VoiceOrbPhase } from './use-voice-orb-frame'

const TINT_INDEX: Record<VoiceOrbPhase, number> = { disabled: 0, idle: 1, listening: 1, writing: 2 }

export const useOrbTint = (phase: VoiceOrbPhase, reduceMotion: boolean) => {
  const { colors } = useTheme()
  const index = useSharedValue(TINT_INDEX[phase])

  useEffect(() => {
    index.value = reduceMotion
      ? TINT_INDEX[phase]
      : withTiming(TINT_INDEX[phase], { duration: voiceMotion.tint, easing: easing.gentle })
  }, [phase, reduceMotion, index])

  return useAnimatedProps(() => ({
    fill: interpolateColor(index.value, [0, 1, 2], [colors.sage.soft, colors.sage.emph, colors.sage.sending]),
  }))
}

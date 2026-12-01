import { useEffect } from 'react'
import { useAnimatedProps, useSharedValue, withTiming } from 'react-native-reanimated'
import { easing, voiceMotion } from '@tides/styleguide'
import { type VoiceOrbPhase } from './use-voice-orb-frame'

export const useOrbDotsOpacity = (phase: VoiceOrbPhase, reduceMotion: boolean) => {
  const shown = phase === 'idle' || phase === 'disabled'
  const opacity = useSharedValue(shown ? 1 : 0)

  useEffect(() => {
    const target = shown ? 1 : 0
    opacity.value = reduceMotion
      ? target
      : withTiming(target, { duration: shown ? voiceMotion.dotsIn : voiceMotion.dotsOut, easing: easing.gentle })
  }, [shown, reduceMotion, opacity])

  return useAnimatedProps(() => ({ opacity: opacity.value }))
}

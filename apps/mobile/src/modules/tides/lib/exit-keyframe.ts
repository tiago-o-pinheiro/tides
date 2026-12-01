import { Keyframe } from 'react-native-reanimated'
import { duration, easing, revealTranslateY } from '@tides/styleguide'

export const exitKeyframe = new Keyframe({
  0: {
    opacity: 1,
    transform: [{ translateY: 0 }],
  },
  100: {
    opacity: 0,
    transform: [{ translateY: revealTranslateY }],
    easing: easing.gentle,
  },
}).duration(duration.gentle)

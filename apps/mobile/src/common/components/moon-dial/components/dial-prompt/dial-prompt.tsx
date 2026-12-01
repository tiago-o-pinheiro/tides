import Animated, {
  FadeIn,
  FadeOut,
  LinearTransition,
  useReducedMotion,
  type SharedValue,
} from 'react-native-reanimated'
import { duration, easing } from '@tides/styleguide'
import { useDialPromptOpacity } from './hooks/use-dial-prompt-opacity'
import { stylesFor } from './styles'
import { useTheme } from '@tides/ui/theme'

const PROMPT_FONT_SCALE_MAX = 1.4

type DialPromptProps = {
  text: string
  holdProgress: SharedValue<number>
}

export const DialPrompt = ({ text, holdProgress }: DialPromptProps) => {
  const { scheme } = useTheme()
  const styles = stylesFor(scheme)
  const { animatedStyle } = useDialPromptOpacity({ holdProgress })
  const reducedMotion = useReducedMotion()

  const entering = reducedMotion
    ? FadeIn.duration(duration.normal)
    : FadeIn.duration(duration.gentle).easing(easing.gentle)

  const frameLayoutProps = reducedMotion
    ? {}
    : { layout: LinearTransition.duration(duration.stage).easing(easing.gentle) }

  return (
    <Animated.Text
      key={text}
      style={[styles.text, animatedStyle]}
      maxFontSizeMultiplier={PROMPT_FONT_SCALE_MAX}
      entering={entering}
      {...frameLayoutProps}
      {...(reducedMotion
        ? {}
        : { exiting: FadeOut.duration(duration.normal).easing(easing.exit) })}
    >
      {text}
    </Animated.Text>
  )
}

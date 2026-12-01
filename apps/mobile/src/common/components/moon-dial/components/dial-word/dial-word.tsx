import Animated, { type SharedValue } from 'react-native-reanimated'
import { useDialWordHold } from './hooks/use-dial-word-hold'
import { useDialWordCrossfade } from './hooks/use-dial-word-crossfade'
import { stylesFor } from './styles'
import { useTheme } from '@tides/ui/theme'

type DialWordProps = {
  moodWords: readonly string[]
  displayedWordIndex: number | null
  live: boolean
  holding: boolean
  holdProgress: SharedValue<number>
}

export const DialWord = ({
  moodWords,
  displayedWordIndex,
  live,
  holding,
  holdProgress,
}: DialWordProps) => {
  const { scheme } = useTheme()
  const styles = stylesFor(scheme)
  const { holdDimStyle } = useDialWordHold({ holdProgress, live })

  const word =
    live && displayedWordIndex !== null
      ? moodWords[displayedWordIndex] ?? ''
      : ''
  const { renderedWord, wordStyle } = useDialWordCrossfade(word, holding)

  return (
    <Animated.View style={[styles.slot, holdDimStyle]}>
      {renderedWord !== '' ? (
        <Animated.Text
          style={[styles.word, wordStyle]}
          allowFontScaling={false}
        >
          {renderedWord}
        </Animated.Text>
      ) : null}
    </Animated.View>
  )
}

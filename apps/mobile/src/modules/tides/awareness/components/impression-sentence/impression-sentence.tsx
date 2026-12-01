import { Text } from 'react-native'
import { sizes, typography } from '@tides/styleguide'
import { useTheme } from '@tides/ui/theme'
import { useCappedLineHeight } from '../../../../../common/hooks/use-capped-line-height'
import { type SentencePart } from '../../lib/render-impression'
import { stylesFor } from './styles'

export type SentenceRegister = 'pencil' | 'ink'

type ImpressionSentenceProps = {
  parts: readonly SentencePart[]
  register: SentenceRegister
}

export const ImpressionSentence = ({ parts, register }: ImpressionSentenceProps) => {
  const { scheme } = useTheme()
  const styles = stylesFor(scheme)
  const lineHeight = useCappedLineHeight(
    typography.reading.lineHeight,
    sizes.you.essay.proseScaleCeiling,
  )
  const isInk = register === 'ink'

  return (
    <Text
      style={[isInk ? styles.ink : styles.pencil, { lineHeight }]}
      maxFontSizeMultiplier={sizes.you.essay.proseScaleCeiling}
    >
      {parts.map((part, index) => (
        <Text
          key={index}
          style={part.isMoodWord ? (isInk ? styles.moodInInk : styles.moodInPencil) : undefined}
        >
          {part.text}
        </Text>
      ))}
    </Text>
  )
}

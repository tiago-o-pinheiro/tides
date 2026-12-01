import { Text, View } from 'react-native'
import Animated, { FadeIn } from 'react-native-reanimated'
import { type Models } from '@tides/models'
import { duration, easing, sizes, typography } from '@tides/styleguide'
import { Button, ChromeGlyph, Plate } from '@tides/ui'
import { useReduceMotion } from '@tides/ui/hooks/use-reduce-motion'
import { useTheme } from '@tides/ui/theme'
import { useCappedLineHeight } from '../../../../../common/hooks/use-capped-line-height'
import { useTranslate } from '../../../../language'
import { TidesSignature } from '../../tides-signature'
import { stylesFor } from './styles'

type ReplyBlockProps = {
  replies: Models.ReplyTurn[]
  canReply: boolean
  support: boolean
  onReply?: ((turn: 1 | 2) => void) | undefined
}

const PROSE_CEILING = sizes.fontScaleCeiling.body

export const ReplyBlock = ({ replies, canReply, support, onReply }: ReplyBlockProps) => {
  const { scheme, colors } = useTheme()
  const styles = stylesFor(scheme)
  const t = useTranslate()
  const reduceMotion = useReduceMotion()
  const lineHeight = useCappedLineHeight(typography.reading.lineHeight, PROSE_CEILING)

  if (support || replies.length === 0 || replies.some((reply) => reply.support)) return null

  const reveal = reduceMotion ? {} : { entering: FadeIn.duration(duration.gentle).easing(easing.gentle) }

  return (
    <View style={styles.pairs}>
      {replies.map((reply) => {
        const waiting = reply.turn === 1 && reply.answer === null
        const answer = waiting ? t('day.reply.waiting') : reply.answer
        const offersMore = reply.turn === 1 && canReply && replies.length === 1 && !waiting && onReply

        return (
          <Plate key={reply.id} variant="raised">
            <Text
              style={[styles.yours, { lineHeight }]}
              maxFontSizeMultiplier={PROSE_CEILING}
              accessibilityLabel={`${t('day.reply.yours.a11y')}: ${reply.text}`}
            >
              {reply.text}
            </Text>
            {answer !== null ? (
              <Animated.View key={waiting ? 'waiting' : 'answer'} {...(waiting ? {} : reveal)} style={styles.well}>
                <TidesSignature label={t('day.reply.signature')} breathing={waiting} />
                <Text
                  style={[styles.tides, waiting ? styles.waiting : null, { lineHeight }]}
                  maxFontSizeMultiplier={PROSE_CEILING}
                  accessibilityLabel={`${t('day.reply.tides.a11y')}: ${answer}`}
                  accessibilityLiveRegion="polite"
                >
                  {answer}
                </Text>
                {offersMore ? (
                  <View style={styles.action}>
                    <Button
                      size="compact"
                      variant="secondary"
                      label={t('day.reply.more')}
                      onPress={() => onReply(2)}
                      leadingGlyph={<ChromeGlyph name="write" size={sizes.button.compactGlyph} color={colors.text.secondary} />}
                    />
                  </View>
                ) : null}
              </Animated.View>
            ) : null}
          </Plate>
        )
      })}
    </View>
  )
}

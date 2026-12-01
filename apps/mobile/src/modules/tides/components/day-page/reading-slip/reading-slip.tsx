import { Text, View } from 'react-native'
import Animated, { LayoutAnimationConfig } from 'react-native-reanimated'
import { sizes, typography } from '@tides/styleguide'
import { Button, ChromeGlyph, Plate, Skeleton, SkeletonText } from '@tides/ui'
import { useTheme } from '@tides/ui/theme'
import { WaitLine } from '../../../../../common/components/wait-line'
import { type ReadingWaitStage } from '../../../../../common/lib/reading-wait-stage'
import { useCappedLineHeight } from '../../../../../common/hooks/use-capped-line-height'
import { useTranslate } from '../../../../language'
import { TidesSignature } from '../../tides-signature'
import { type DayReadingState } from '../lib/day-reading-state'
import { DayWords } from '../day-words'
import { ReadingRelation } from './reading-relation'
import { useSlipArrival } from './hooks/use-slip-arrival'
import { relationSlotOf } from './lib/relation-slot'
import { stylesFor } from './styles'

export type SlipState = Extract<DayReadingState, { kind: 'reading' | 'waiting' | 'offline' | 'support' }>

const PROSE_CEILING = sizes.fontScaleCeiling.body
const WAIT_BREATH_UNTIL_STAGE = 3
const IDEA_LINES = sizes.dayPage.ideaLines

type ReadingSlipProps = {
  state: SlipState
  canReply?: boolean
  turns?: number
  support?: boolean
  waitStage?: ReadingWaitStage
  onReply?: (() => void) | undefined
  onOpenDay?: ((entryId: string) => void) | undefined
}

export const ReadingSlip = ({ state, canReply = false, turns = 0, support = false, waitStage = 0, onReply, onOpenDay }: ReadingSlipProps) => {
  const { scheme, colors } = useTheme()
  const styles = stylesFor(scheme)
  const t = useTranslate()
  const { shown, arrival, contentStyle } = useSlipArrival(state)
  const leadLineHeight = useCappedLineHeight(typography.voice.lineHeight, PROSE_CEILING)
  const bodyLineHeight = useCappedLineHeight(typography.voiceSmall.lineHeight, PROSE_CEILING)
  const lead = [styles.paragraph, { lineHeight: leadLineHeight }]
  const slot = shown.kind === 'reading' ? relationSlotOf(shown.reading.echo, t) : null
  const [idea, ...rest] = shown.kind === 'reading' ? shown.reading.paragraphs : []
  const canOfferReply = canReply && turns === 0 && !support && onReply !== undefined

  return (
    <Plate variant="raised">
      <TidesSignature
        label={t('day.reading.signature')}
        breathing={shown.kind === 'waiting' && waitStage < WAIT_BREATH_UNTIL_STAGE}
      />
      <LayoutAnimationConfig key={arrival} skipEntering skipExiting>
        <Animated.View style={contentStyle}>
          {shown.kind === 'waiting' || shown.kind === 'offline' ? (
            <WaitLine reflectionsEnabled state={shown.kind} align="start" fontScaleCeiling={PROSE_CEILING} stage={waitStage} />
          ) : null}
          {shown.kind === 'waiting' && waitStage < WAIT_BREATH_UNTIL_STAGE ? (
            <Skeleton style={styles.waitBars}>
              <SkeletonText lines={sizes.skeleton.readingLines} lineHeight={leadLineHeight} />
            </Skeleton>
          ) : null}
          {shown.kind === 'support' ? (
            <>
              <Text style={lead} maxFontSizeMultiplier={PROSE_CEILING}>
                {t('today.insight.support.title')}
              </Text>
              <Text style={[styles.supportBody, { lineHeight: bodyLineHeight }]} maxFontSizeMultiplier={PROSE_CEILING}>
                {t('today.insight.support.body')}
              </Text>
            </>
          ) : null}
          {shown.kind === 'reading' ? (
            <>
              {slot ? <ReadingRelation slot={slot} onOpenDay={onOpenDay} {...(shown.reading.echo ? { lead: shown.reading.echo.lead } : {})} /> : null}
              {idea !== undefined ? (
                <DayWords
                  text={idea}
                  voice="reading"
                  surface="plate"
                  wholeUpTo={IDEA_LINES}
                  clampTo={IDEA_LINES}
                  readMoreLabel={t('day.reading.more')}
                  more={
                    rest.length > 0
                      ? rest.map((paragraph, index) => (
                          <Text key={index} style={[lead, styles.paragraphGap]} maxFontSizeMultiplier={PROSE_CEILING}>
                            {paragraph}
                          </Text>
                        ))
                      : undefined
                  }
                />
              ) : null}
              {shown.reading.question ? (
                <View style={styles.question}>
                  <Text
                    style={styles.questionEyebrow}
                    maxFontSizeMultiplier={sizes.fontScaleCeiling.eyebrow}
                  >
                    {t('day.question.eyebrow')}
                  </Text>
                  <Text style={[lead, styles.questionText]} maxFontSizeMultiplier={PROSE_CEILING}>
                    {shown.reading.question}
                  </Text>
                </View>
              ) : null}
              {canOfferReply && shown.reading.question ? (
                <View style={styles.action}>
                  <Button
                    size="compact"
                    variant="secondary"
                    label={t('day.reply.action')}
                    onPress={onReply}
                    leadingGlyph={<ChromeGlyph name="reply" size={sizes.button.compactGlyph} color={colors.text.secondary} />}
                  />
                </View>
              ) : null}
            </>
          ) : null}
        </Animated.View>
      </LayoutAnimationConfig>
    </Plate>
  )
}

import { useEffect } from 'react'
import { Text, View } from 'react-native'
import { sizes, typography } from '@tides/styleguide'
import { type Models } from '@tides/models'
import { useTheme } from '@tides/ui/theme'
import { useCappedLineHeight } from '../../../../../common/hooks/use-capped-line-height'
import { useTranslate } from '../../../../language'
import { TidesSignature } from '../../../components/tides-signature'
import { localDateString } from '../../../lib/local-date'
import { useAckHold } from '../../hooks/use-ack-hold'
import { useAnswerClaims } from '../../hooks/use-answer-claims'
import { useAnswerState } from '../../hooks/use-answer-state'
import { useAwarenessClaim } from '../../hooks/use-awareness-claim'
import { useClaimReconcile } from '../../hooks/use-claim-reconcile'
import { answerFromView } from '../../lib/answer-machine'
import { footRowFor } from '../../lib/foot-row'
import { renderImpression } from '../../lib/render-impression'
import { ImpressionFoot } from '../impression-foot'
import { ImpressionSentence, type SentenceRegister } from '../impression-sentence'
import { stylesFor } from './styles'

type NoticedImpressionProps = {
  impression: Models.AwarenessImpression
  view: Models.AwarenessView
  onBusyChange: (isBusy: boolean) => void
  eyebrow?: string
  unansweredRegister?: SentenceRegister
}

export const NoticedImpression = ({
  impression,
  view,
  onBusyChange,
  eyebrow,
  unansweredRegister = 'ink',
}: NoticedImpressionProps) => {
  const { scheme } = useTheme()
  const styles = stylesFor(scheme)
  const t = useTranslate()
  const awarenessClaim = useAwarenessClaim()
  const { state, dispatch, endAck } = useAnswerState(impression.state)
  const claim = useClaimReconcile({
    impressionKey: impression.key,
    view,
    state,
    dispatch,
    claim: awarenessClaim,
  })
  const { answer, undo, takeBack } = useAnswerClaims({
    impressionKey: impression.key,
    claim,
    state,
    dispatch,
  })
  const { undoAreaRef } = useAckHold({ ack: state.ack, onExpire: endAck })
  const chipLineHeight = useCappedLineHeight(
    typography.label.lineHeight,
    sizes.button.labelFontScaleCeiling,
  )

  const viewAnswer = answerFromView(view, impression.key)
  const isBusy = state.ack !== null || (viewAnswer !== null && viewAnswer !== state.answer)
  useEffect(() => {
    onBusyChange(isBusy)
    return () => onBusyChange(false)
  }, [isBusy, onBusyChange])

  const { parts, evidence } = renderImpression(impression, t, localDateString(new Date()))
  const isConfirmed = state.answer === 'confirmed'

  return (
    <View style={styles.body}>
      {eyebrow === undefined ? null : (
        <View style={styles.signatureRow}>
          <TidesSignature label={eyebrow} />
          {isConfirmed ? (
            <View style={styles.chip}>
              <Text style={[styles.chipLabel, { lineHeight: chipLineHeight }]} maxFontSizeMultiplier={sizes.button.labelFontScaleCeiling}>
                {t('awareness.state.confirmed')}
              </Text>
            </View>
          ) : null}
        </View>
      )}
      <ImpressionSentence parts={parts} register={isConfirmed ? 'ink' : unansweredRegister} />
      <ImpressionFoot
        evidence={evidence}
        moon={null}
        align="start"
        look="buttons"
        row={footRowFor('page', state)}
        handlers={{ answer, undo, takeBack }}
        undoAreaRef={undoAreaRef}
      />
    </View>
  )
}

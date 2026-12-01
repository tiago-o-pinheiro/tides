import { Text } from 'react-native'
import { sizes } from '@tides/styleguide'
import { type Models } from '@tides/models'
import { useTheme } from '@tides/ui/theme'
import { PopupSheet } from '../../../../../common/components/popup-scaffold'
import { useTranslate } from '../../../../language'
import { TideLineMark } from '../../../components/tide-line-mark'
import { localDateString } from '../../../lib/local-date'
import { useAckHold } from '../../hooks/use-ack-hold'
import { useAnswerClaims } from '../../hooks/use-answer-claims'
import { useAnswerState } from '../../hooks/use-answer-state'
import { useAwarenessClaim } from '../../hooks/use-awareness-claim'
import { footRowFor, type ImpressionVariant } from '../../lib/foot-row'
import { renderImpression } from '../../lib/render-impression'
import { ImpressionFoot } from '../impression-foot'
import { useTonightMoon } from './hooks/use-tonight-moon'
import { stylesFor } from './styles'

type ImpressionPopupProps = {
  impression: Models.AwarenessImpression
  variant: ImpressionVariant
  visible: boolean
  evidenceLabel?: string
  onClose: () => void
}

export const ImpressionPopup = ({ impression, variant, visible, onClose, evidenceLabel }: ImpressionPopupProps) => {
  const { scheme } = useTheme()
  const styles = stylesFor(scheme)
  const t = useTranslate()
  const claim = useAwarenessClaim()
  const { state, dispatch, endAck } = useAnswerState(impression.state)
  const { answer, undo, takeBack } = useAnswerClaims({
    impressionKey: impression.key,
    claim,
    state,
    dispatch,
  })
  const { undoAreaRef } = useAckHold({ ack: state.ack, onExpire: endAck })
  const tonightMoon = useTonightMoon()

  const { sentence, evidence } = renderImpression(impression, t, localDateString(new Date()))
  const isInked = state.answer === 'confirmed'
  const eyebrow = t('awareness.echoes.eyebrow')
  const a11yLabel = [eyebrow, sentence, isInked ? t('awareness.state.confirmed') : null]
    .filter((part): part is string => part !== null)
    .join('. ')

  return (
    <PopupSheet
      visible={visible}
      onClose={onClose}
      fit="content"
      emblem={<TideLineMark size={sizes.almanac.sheetEmblem} />}
      identity={
        <Text style={styles.eyebrow} maxFontSizeMultiplier={sizes.button.labelFontScaleCeiling}>
          {eyebrow}
        </Text>
      }
      title=""
      body={sentence}
      bodyRegister={isInked ? 'ink' : 'oracle'}
      foot={
        <ImpressionFoot
          evidence={evidenceLabel ?? evidence}
          moon={variant === 'echoes' ? null : tonightMoon}
          row={footRowFor(variant, state)}
          handlers={{ answer, undo, takeBack }}
          undoAreaRef={undoAreaRef}
        />
      }
      a11yLabel={a11yLabel}
      closeA11yLabel={t('popup.action.close')}
    />
  )
}

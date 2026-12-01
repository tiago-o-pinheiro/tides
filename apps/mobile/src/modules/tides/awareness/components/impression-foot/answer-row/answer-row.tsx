import { View } from 'react-native'
import Animated, { FadeIn, FadeOut } from 'react-native-reanimated'
import { duration, easing } from '@tides/styleguide'
import { useReduceMotion } from '../../../../../../common/hooks/use-reduce-motion'
import { useTranslate } from '../../../../../language'
import { type Answer } from '../../../lib/answer-machine'
import { type AnswerHandlers } from '../../../lib/answer-handlers'
import { type FootAlign } from '../styles'
import { AnswerChoice, type AnswerLook } from './answer-choice'
import { styles } from './styles'

type AnswerRowProps = {
  handlers: AnswerHandlers
  given: Extract<Answer, 'confirmed' | 'rejected'> | null
  align?: FootAlign
  look?: AnswerLook
}

export const AnswerRow = ({ handlers, given, align = 'center', look = 'links' }: AnswerRowProps) => {
  const t = useTranslate()
  const reduceMotion = useReduceMotion()
  const crossfade = reduceMotion
    ? {}
    : {
        entering: FadeIn.duration(duration.normal).easing(easing.gentle),
        exiting: FadeOut.duration(duration.fast).easing(easing.gentle),
      }

  const isConfirmedGiven = given === 'confirmed'
  const isRejectedGiven = given === 'rejected'

  const rowStyle = [styles.row, align === 'start' ? styles.rowStart : undefined, look === 'buttons' ? styles.rowButtons : undefined]

  return (
    <Animated.View style={rowStyle} {...crossfade}>
      <View>
        <AnswerChoice
          look={look}
          label={t('awareness.action.confirm')}
          selected={isConfirmedGiven}
          accessibilityHint={t(isConfirmedGiven ? 'awareness.action.undo.a11y' : 'awareness.action.confirm.a11y')}
          onPress={isConfirmedGiven ? handlers.takeBack : () => handlers.answer('confirm')}
        />
      </View>
      <View>
        <AnswerChoice
          look={look}
          label={t('awareness.action.reject')}
          selected={isRejectedGiven}
          accessibilityHint={t(isRejectedGiven ? 'awareness.action.undo.a11y' : 'awareness.action.reject.a11y')}
          onPress={isRejectedGiven ? handlers.takeBack : () => handlers.answer('reject')}
        />
      </View>
    </Animated.View>
  )
}

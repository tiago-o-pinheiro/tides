import { useCallback, useEffect, useMemo, useRef } from 'react'
import { BackHandler, StyleSheet, View, type Text } from 'react-native'
import Animated from 'react-native-reanimated'
import type { Models } from '@tides/models'
import { useReduceMotion } from '../../../../../common/hooks/use-reduce-motion'
import type {
  QuestionItemDefinition,
  QuestionsExit,
  QuestionsStage,
  QuestionsSurface,
} from '../../questions.types'
import { buildSurface } from './build-surface'
import { ClosingSurface } from './closing-surface'
import { IntroSurface } from './intro-surface'
import { QuestionsItemSurface } from './questions-item-surface'
import { useHeaderFocus } from './hooks/use-header-focus'
import { useQuestionStages } from './hooks/use-question-stages'
import { useStageExchange } from './hooks/use-stage-exchange'

type QuestionsFlowProps = {
  open: boolean
  items: readonly QuestionItemDefinition[]
  showIntro: boolean
  onConsent: (decision: Models.QuestionsConsentDecision) => void
  onExit: (exit: QuestionsExit) => void
}

const renderSurface = (surface: QuestionsSurface | null) => {
  if (!surface) return null
  switch (surface.kind) {
    case 'intro':
      return <IntroSurface {...surface.props} />
    case 'item':
      return <QuestionsItemSurface {...surface.props} />
    case 'closing':
      return <ClosingSurface {...surface.props} />
  }
}

export const QuestionsFlow = ({
  open,
  items,
  showIntro,
  onConsent,
  onExit,
}: QuestionsFlowProps) => {
  const reduceMotion = useReduceMotion()
  const { stage, answers, actions } = useQuestionStages({
    items,
    showIntro,
    onConsent,
    onExit,
  })
  const { headerRef, focusHeader } = useHeaderFocus()
  // The surface on its way out must never hold the ref focus is moved to: it
  // unmounts mid-exchange and would null the incoming question's header on the
  // way past.
  const leavingHeaderRef = useRef<Text | null>(null)
  const answerDwellingRef = useRef(false)

  // Selection advances the surface, so focus has to be carried to the incoming
  // question — after its arrival finishes, not at its start, or the move lands
  // on a surface that is still leaving (spec §13). The intro carries a header
  // too; the closing deliberately does not take focus.
  const handleSettled = useCallback(
    (settled: QuestionsStage) => {
      if (settled.kind === 'closing') return
      focusHeader()
    },
    [focusHeader],
  )

  const { renderedStage, outgoingStage, arrived, stageStyle, outgoingStyle } =
    useStageExchange({ stage, reduceMotion, onSettled: handleSettled })

  useEffect(() => {
    if (!open) return
    const subscription = BackHandler.addEventListener('hardwareBackPress', () => {
      if (answerDwellingRef.current) return true
      actions.back()
      return true
    })
    return () => subscription.remove()
  }, [open, actions])

  const surface = useMemo(
    () =>
      buildSurface({
        stage: renderedStage,
        items,
        answers,
        headerRef,
        answerDwellingRef,
        actions,
      }),
    [renderedStage, items, answers, headerRef, actions],
  )
  const leaving = useMemo(
    () =>
      outgoingStage
        ? buildSurface({
            stage: outgoingStage,
            items,
            answers,
            headerRef: leavingHeaderRef,
            answerDwellingRef,
            actions,
          })
        : null,
    [outgoingStage, items, answers, actions],
  )

  return (
    <View style={styles.stage}>
      {leaving ? (
        <Animated.View
          pointerEvents="none"
          accessibilityElementsHidden
          importantForAccessibility="no-hide-descendants"
          style={[styles.layer, outgoingStyle]}
        >
          {renderSurface(leaving)}
        </Animated.View>
      ) : null}
      {/* The closing surface mounts at the start of its 600 ms gap and is fully
          invisible until the gap ends, so it must be unreachable by touch and by
          a screen reader until it has arrived (spec §9.2). */}
      <Animated.View
        pointerEvents={arrived ? 'auto' : 'none'}
        accessibilityElementsHidden={!arrived}
        importantForAccessibility={arrived ? 'auto' : 'no-hide-descendants'}
        style={[styles.layer, stageStyle]}
      >
        {renderSurface(surface)}
      </Animated.View>
    </View>
  )
}

const styles = StyleSheet.create({
  stage: {
    flex: 1,
  },
  layer: {
    ...StyleSheet.absoluteFillObject,
  },
})

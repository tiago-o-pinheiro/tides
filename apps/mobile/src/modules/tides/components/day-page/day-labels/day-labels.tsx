import { View, type StyleProp, type ViewStyle } from 'react-native'
import Animated, { FadeOut, LinearTransition } from 'react-native-reanimated'
import { type Models } from '@tides/models'
import { duration, easing } from '@tides/styleguide'
import { LabelChip } from '@tides/ui'
import { useReduceMotion } from '@tides/ui/hooks/use-reduce-motion'
import { seeDaysOf } from '@tides/translations'
import { useLanguage, useTranslate } from '../../../../language'
import { ChipActions } from './chip-actions'
import { RemovedNotice } from './removed-notice'
import { useOpenLabel } from './hooks/use-open-label'
import { useRemovedNotice } from './hooks/use-removed-notice'
import { KIND_TITLE_KEY, LABEL_KINDS } from './lib/label-kinds'
import { labelWordOf } from '../../../lib/label-word'
import { styles } from './styles'

type DayLabelsProps = {
  labels: Models.DayExtras['labels']
  onRemove: (labelId: string) => Promise<boolean> | void
  onRestore: (labelId: string) => Promise<boolean> | void
  onSeeDays?: ((label: Models.EntryLabel) => void) | undefined
  style?: StyleProp<ViewStyle>
}

export const DayLabels = ({ labels, onRemove, onRestore, onSeeDays, style }: DayLabelsProps) => {
  const t = useTranslate()
  const { language } = useLanguage()
  const shown = labels.flatMap((label) => {
    const word = labelWordOf(label, t, language)
    return word === null ? [] : [{ label, word }]
  })
  const { openLabelId, toggle, close } = useOpenLabel(shown.map(({ label }) => label.labelId))
  const { notice, fading, show, dismiss } = useRemovedNotice()
  const reduceMotion = useReduceMotion()

  if (shown.length === 0 && notice === null) return null

  const handleRemove = async (labelId: string) => {
    const target = shown.find(({ label }) => label.labelId === labelId)
    if (target === undefined) return
    close()
    show({ labelId, word: target.word })
    const removed = await onRemove(labelId)
    if (removed === false) dismiss()
  }

  const handleUndo = (removed: { labelId: string }) => {
    dismiss()
    void onRestore(removed.labelId)
  }

  const handleSee = (labelId: string) => {
    const target = shown.find(({ label }) => label.labelId === labelId)
    if (target !== undefined) onSeeDays?.(target.label)
  }

  const openWord = shown.find(({ label }) => label.labelId === openLabelId)?.word ?? ''
  const leaving = FadeOut.duration(duration.gentle).easing(easing.gentle)
  const reflow = reduceMotion
    ? {}
    : { layout: LinearTransition.duration(duration.gentle).easing(easing.gentle), exiting: leaving }
  const orderedChips = LABEL_KINDS.flatMap((kind) =>
    shown.filter(({ label }) => label.kind === kind).map(({ label, word }) => ({ kind, label, word })),
  )

  return (
    <View style={[styles.root, style]}>
      <Animated.View style={styles.chips} {...reflow}>
        {orderedChips.map(({ kind, label, word }) => (
          <Animated.View key={label.labelId} {...reflow}>
            <LabelChip
              label={word}
              kind={kind}
              kindLabel={t(KIND_TITLE_KEY[kind])}
              state={openLabelId === null ? 'rest' : openLabelId === label.labelId ? 'open' : 'receded'}
              accessibilityHint={t('day.label.a11y-hint')}
              onPress={() => toggle(label.labelId)}
            />
          </Animated.View>
        ))}
      </Animated.View>
      {openLabelId !== null && shown.some(({ label }) => label.labelId === openLabelId) ? (
        <ChipActions
          seeLabel={seeDaysOf(language, openWord)}
          removeLabel={t('day.label.remove')}
          onSee={onSeeDays ? () => handleSee(openLabelId) : undefined}
          onRemove={() => void handleRemove(openLabelId)}
        />
      ) : null}
      {notice !== null ? (
        <RemovedNotice word={notice.word} fading={fading} onUndo={() => handleUndo(notice)} />
      ) : null}
    </View>
  )
}

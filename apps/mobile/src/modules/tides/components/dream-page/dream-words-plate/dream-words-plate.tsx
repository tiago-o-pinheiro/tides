import { AccessibilityInfo, Text, View } from 'react-native'
import { useEffect } from 'react'
import { sizes } from '@tides/styleguide'
import { Plate, QuietAction } from '@tides/ui'
import { useTheme } from '@tides/ui/theme'
import type { KeptDreamWordsOnNight } from '../../../../../core/services/cache'
import { useTranslate } from '../../../../language'
import { DayWords } from '../../day-page/day-words'
import { stylesFor } from './styles'

const LABEL_CEILING = sizes.field.fontScaleCeiling.note
const NOTICE_CEILING = sizes.fontScaleCeiling.body
const WORDS_LINES = sizes.dayPage.wordsLines

type DreamWordsPlateProps = {
  kept: KeptDreamWordsOnNight | null
  hasLetGo: boolean
  onContinue?: (() => void) | undefined
  onLetGo: () => void
  onUndo: () => void
}

export const DreamWordsPlate = ({ kept, hasLetGo, onContinue, onLetGo, onUndo }: DreamWordsPlateProps) => {
  const { scheme } = useTheme()
  const styles = stylesFor(scheme)
  const t = useTranslate()
  const letGoLine = t('dream.kept.removed')

  useEffect(() => {
    if (hasLetGo) AccessibilityInfo.announceForAccessibility(letGoLine)
  }, [hasLetGo, letGoLine])

  if (hasLetGo) {
    return (
      <View style={styles.letGo} accessibilityLiveRegion="polite">
        <Text style={styles.line} maxFontSizeMultiplier={NOTICE_CEILING}>
          {letGoLine}
        </Text>
        <QuietAction tone="secondary" label={t('day.label.undo')} onPress={onUndo} />
      </View>
    )
  }
  if (kept === null) return null

  return (
    <Plate>
      <Text style={styles.line} maxFontSizeMultiplier={LABEL_CEILING}>
        {t('dream.kept.line')}
      </Text>
      <View style={styles.words}>
        <DayWords
          text={kept.note}
          wholeUpTo={WORDS_LINES.reopenedWhole}
          clampTo={WORDS_LINES.reopenedClamp}
          readMoreLabel={t('day.read-all')}
          selectable
          surface="plate"
        />
      </View>
      <View style={styles.actions}>
        {onContinue ? <QuietAction tone="secondary" label={t('day.kept.continue')} onPress={onContinue} /> : null}
        <QuietAction
          tone="tertiary"
          surface="plate"
          label={t('day.kept.discard')}
          accessibilityLabel={t('day.kept.discard.a11y')}
          onPress={onLetGo}
        />
      </View>
    </Plate>
  )
}

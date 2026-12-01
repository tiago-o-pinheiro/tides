import { Text, View, type StyleProp, type ViewStyle } from 'react-native'
import { type Models } from '@tides/models'
import { sizes, typography } from '@tides/styleguide'
import { Plate, SectionHeader } from '@tides/ui'
import { useTheme } from '@tides/ui/theme'
import { useCappedLineHeight } from '../../../../../common/hooks/use-capped-line-height'
import { moodOrbKeyAt } from '../../../../../common/lib/mood-orb-keys'
import { useTranslate } from '../../../../language'
import { DayLabels } from '../day-labels'
import { DayWords } from '../day-words'
import { useLabelCorrection } from '../hooks/use-label-correction'
import { type DayMood } from '../lib/day-mood'
import { EntryAction } from './entry-action'
import { stylesFor } from './styles'

type DayEntryBlockProps = {
  entryId: string
  style: StyleProp<ViewStyle>
  mood: DayMood
  words: string
  labels: Models.DayExtras['labels'] | null
  showsAddWords: boolean
  fold: 'falloff' | 'plain'
  onAddWords?: (() => void) | undefined
  onEditToday?: (() => void) | undefined
  onSeeLabel?: ((labelId: string) => void) | undefined
}

const MOOD_CEILING = sizes.fontScaleCeiling.title
const WORDS_CLAMP = sizes.dayPage.wordsLines.clamp
const WORDS_PREVIEW = sizes.dayPage.wordsLines.preview

export const DayEntryBlock = ({
  entryId,
  style,
  mood,
  words,
  labels,
  showsAddWords,
  fold,
  onAddWords,
  onEditToday,
  onSeeLabel,
}: DayEntryBlockProps) => {
  const { colors, scheme } = useTheme()
  const styles = stylesFor(scheme)
  const t = useTranslate()
  const { remove, restore } = useLabelCorrection(entryId)
  const moodLineHeight = useCappedLineHeight(typography.dayMoodWord.lineHeight, MOOD_CEILING)
  const hasMood = mood.moodWord !== ''
  const moodLabel = mood.intensityWord ? t('entry.capsule.mood', { mood: mood.moodWord, intensity: mood.intensityWord }) : mood.moodWord
  const hasLabels = labels !== null && labels.length > 0
  const clamp = fold === 'plain' ? WORDS_PREVIEW : WORDS_CLAMP

  return (
    <View style={style}>
      <SectionHeader title={t('day.text.title')} />
      <Plate>
        {hasMood ? (
          <View accessible accessibilityLabel={`${t('day.glance.felt')}: ${moodLabel}`}>
            <Text
              style={[styles.mood, { color: colors.journey.moodInk[moodOrbKeyAt(mood.colorIdx) ?? 'neutral'], lineHeight: moodLineHeight }]}
              maxFontSizeMultiplier={MOOD_CEILING}
            >
              {moodLabel}
            </Text>
          </View>
        ) : null}
        {labels !== null ? (
          <DayLabels
            key={entryId}
            style={hasMood ? styles.labels : null}
            labels={labels}
            onRemove={remove}
            onRestore={restore}
            onSeeDays={onSeeLabel ? (label) => onSeeLabel(label.labelId) : undefined}
          />
        ) : null}
        {words.length > 0 ? (
          <>
            {hasMood || hasLabels ? <View style={styles.divider} /> : null}
            <DayWords
              text={words}
              wholeUpTo={clamp}
              clampTo={clamp}
              readMoreLabel={t('day.text.more')}
              surface="plate"
              fold={fold}
            />
          </>
        ) : null}
        {showsAddWords && onAddWords ? (
          <EntryAction label={t('day.add-words')} onPress={onAddWords} separated={hasMood || hasLabels} />
        ) : null}
        {words.length > 0 && onEditToday ? (
          <EntryAction label={t('day.edit')} accessibilityHint={t('day.edit.a11y-hint')} onPress={onEditToday} separated />
        ) : null}
      </Plate>
    </View>
  )
}

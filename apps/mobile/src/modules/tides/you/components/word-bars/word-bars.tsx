import { Text, View } from 'react-native'
import { sizes, typography } from '@tides/styleguide'
import { Plate } from '@tides/ui'
import { useTheme } from '@tides/ui/theme'
import { useCappedLineHeight } from '../../../../../common/hooks/use-capped-line-height'
import { useTranslate } from '../../../../language'
import { moodWordFor } from '../affect-map/mood-word'
import { isMoodSlot, ORB_KEY_BY_SLOT } from '../affect-map/lib/mood-anchors'
import { WORDS_MIN_DAYS, type WordDayCount } from '../../lib/word-day-counts'
import { WordBarRow } from './word-bar-row'
import { stylesFor } from './styles'

type WordBarsProps = {
  rows: readonly WordDayCount[]
  totalDays: number
  state: 'ready' | 'unavailable'
}

export const WordBars = ({ rows, totalDays, state }: WordBarsProps) => {
  const { colors, scheme } = useTheme()
  const styles = stylesFor(scheme)
  const t = useTranslate()
  const leadLineHeight = useCappedLineHeight(
    typography.readingSmall.lineHeight,
    sizes.fontScaleCeiling.title,
  )

  if (state === 'unavailable' && rows.length === 0) {
    return (
      <Plate>
        <Text
          style={styles.note}
          accessibilityLiveRegion="polite"
          maxFontSizeMultiplier={sizes.fontScaleCeiling.body}
        >
          {t('you.words.unavailable')}
        </Text>
      </Plate>
    )
  }

  const leader = rows[0]

  if (leader === undefined || !isMoodSlot(leader.slot) || totalDays < WORDS_MIN_DAYS) {
    return (
      <Plate>
        <Text style={styles.note} maxFontSizeMultiplier={sizes.fontScaleCeiling.body}>
          {t('you.words.empty')}
        </Text>
      </Plate>
    )
  }

  const maxDays = Math.max(...rows.map(({ days }) => days))
  const leaderWord = moodWordFor(t, leader.slot)
  const lead = t('you.words.lead', { word: leaderWord })
  const wordAt = lead.indexOf(leaderWord)
  const leadBefore = wordAt < 0 ? lead : lead.slice(0, wordAt)
  const leadAfter = wordAt < 0 ? '' : lead.slice(wordAt + leaderWord.length)

  return (
    <Plate>
      <View style={styles.plate}>
        <Text style={[styles.lead, { lineHeight: leadLineHeight }]} maxFontSizeMultiplier={sizes.fontScaleCeiling.title}>
          {leadBefore}
          {wordAt < 0 ? null : (
            <Text style={[styles.leadWord, { color: colors.journey.moodInk[ORB_KEY_BY_SLOT[leader.slot]] }]}>
              {leaderWord}
            </Text>
          )}
          {leadAfter}
        </Text>
        <View style={styles.rows} accessibilityRole="list">
          {rows.map(({ slot, days }) => (
            <WordBarRow key={slot} slot={slot} days={days} maxDays={maxDays} />
          ))}
        </View>
        <Text style={styles.foot} maxFontSizeMultiplier={sizes.fontScaleCeiling.body}>
          {t('you.words.foot')}
        </Text>
      </View>
    </Plate>
  )
}

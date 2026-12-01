import { Text, View } from 'react-native'
import { Value } from '@sinclair/typebox/value'
import { Models } from '@tides/models'
import { dictionaries, type TranslationKey } from '@tides/translations'
import { sizes } from '@tides/styleguide'
import { useTheme } from '@tides/ui/theme'
import { useTranslate } from '../../../language'
import { formatCapturedDateLabel } from '../../hooks/journey-date'
import { personStyles as styles } from '../person-styles'

const MOOD_WORD_KEYS = [
  'today.mood.0', 'today.mood.1', 'today.mood.2', 'today.mood.3', 'today.mood.4',
] as const

const keyForCondition = (condition: string): TranslationKey | null => {
  if (condition === 'cloud') return 'weather.cloudy'
  if (condition === 'thunder') return 'weather.storm'
  if (condition === 'day') return 'journey.entry.light-bucket.plain.full-light'
  if (condition === 'night') return 'journey.entry.light-bucket.plain.dark'
  for (const prefix of ['weather.', 'astro.sign.']) {
    const key = `${prefix}${condition}`
    if (Object.hasOwn(dictionaries.en, key)) return key as TranslationKey
  }
  return null
}

export const sortedEvidence = (evidence: Models.PatternDayEvidence | undefined) => {
  if (!Value.Check(Models.PatternDayEvidence, evidence)) return null
  const groups = evidence.groups.map((group) => ({
    key: keyForCondition(group.conditionKey),
    days: [...group.days].sort((a, b) =>
      (a.moodSlot ?? Infinity) - (b.moodSlot ?? Infinity) || a.localDayKey.localeCompare(b.localDayKey)),
  }))
  return groups.some((group) => group.key === null) ? null : groups
}

type DayDotsProps = {
  evidence: Models.PatternDayEvidence | undefined
  narrative: string
}

export const DayDots = ({ evidence, narrative }: DayDotsProps) => {
  const t = useTranslate()
  const { colors } = useTheme()
  const groups = sortedEvidence(evidence)
  if (groups === null || evidence === undefined) return null

  const caption = t('echoes.repeats.caption', {
    from: formatCapturedDateLabel(new Date(`${evidence.from}T12:00:00`), t, true),
    to: formatCapturedDateLabel(new Date(`${evidence.to}T12:00:00`), t, true),
  })
  const moodColors = [
    colors.mood.tide, colors.mood.low, colors.mood.neutral, colors.mood.good, colors.mood.great,
  ]
  const summary = groups.map((group) => {
    const days = group.days.map((day) => [
      formatCapturedDateLabel(new Date(`${day.localDayKey}T12:00:00`), t, true),
      day.moodSlot === null ? null : t(MOOD_WORD_KEYS[day.moodSlot]!),
    ].filter(Boolean).join(', ')).join('; ')
    return `${t(group.key!)}: ${days}`
  }).join('. ')

  return (
    <View style={styles.stack}>
      <View
        accessible
        accessibilityRole="image"
        accessibilityLabel={`${narrative}. ${caption} ${summary}`}
        style={[styles.dotsWell, { backgroundColor: colors.surface.well }]}
      >
        {groups.map((group) => (
          <View
            key={group.key}
            style={styles.dotRow}
            accessibilityElementsHidden
            importantForAccessibility="no-hide-descendants"
          >
            <Text
              style={[styles.label, { color: colors.text.secondary }]}
              maxFontSizeMultiplier={sizes.fontScaleCeiling.body}
            >
              {t(group.key!)}
            </Text>
            <View style={styles.dots}>
              {group.days.map((day) => (
                <View
                  key={day.localDayKey}
                  style={[
                    styles.dot,
                    { backgroundColor: day.moodSlot === null ? colors.text.tertiaryOnSurface : moodColors[day.moodSlot] },
                  ]}
                />
              ))}
            </View>
          </View>
        ))}
      </View>
      <Text
        style={[styles.note, { color: colors.text.tertiaryOnSurface }]}
        maxFontSizeMultiplier={sizes.fontScaleCeiling.body}
      >
        {caption}
      </Text>
    </View>
  )
}

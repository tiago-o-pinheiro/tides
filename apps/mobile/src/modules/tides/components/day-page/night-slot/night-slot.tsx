import { type Models } from '@tides/models'
import { Text, View } from 'react-native'
import * as Haptics from 'expo-haptics'
import { radius, sizes } from '@tides/styleguide'
import { Pressable } from '@tides/ui'
import { useTheme } from '@tides/ui/theme'
import { useTranslate } from '../../../../language'
import { nightBeforeKey } from '../../../hooks/diary-day-key'
import { formatPageDateLabel } from '../../../hooks/journey-date'
import { moodLabelFromDescriptor } from '../../../hooks/journey-entry-view'
import { MOOD_WORD_KEYS } from '../../../tides.layout'
import { useNightBefore } from './hooks/use-night-before'
import { stylesFor } from './styles'

const DREAM_PREVIEW_LINES = 2

type NightSlotProps = {
  entry: Models.MoodEntry
  onOpenDream: (dreamId: string) => void
}

export const NightSlot = ({ entry, onOpenDream }: NightSlotProps) => {
  const t = useTranslate()
  const { scheme } = useTheme()
  const styles = stylesFor(scheme)
  const dream = useNightBefore(entry)
  if (dream === null) return null

  const word = moodLabelFromDescriptor(
    dream.moodSlot,
    dream.descriptor,
    MOOD_WORD_KEYS.map((key) => t(key)),
    t('journey.mood.fallback'),
  )
  const press = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => {})
    onOpenDream(dream.id)
  }

  return (
    <Pressable onPress={press} washRadius={radius.xl}>
      <View
        style={styles.slot}
        accessible
        accessibilityRole="button"
        accessibilityLabel={`${t('journey.night.before')}, ${word}`}
        accessibilityHint={t('journey.night.open.a11y', {
          date: formatPageDateLabel(nightBeforeKey(dream.localDayKey), t, false),
        })}
      >
        <View style={styles.head}>
          <Text style={styles.eyebrow} numberOfLines={1} maxFontSizeMultiplier={sizes.fontScaleCeiling.eyebrow}>
            {t('journey.night.before')}
          </Text>
          <Text style={styles.word} numberOfLines={1} maxFontSizeMultiplier={sizes.fontScaleCeiling.title}>
            {word}
          </Text>
        </View>
        <Text
          style={styles.text}
          numberOfLines={DREAM_PREVIEW_LINES}
          ellipsizeMode="tail"
          maxFontSizeMultiplier={sizes.fontScaleCeiling.body}
        >
          {dream.text.replace(/\s+/g, ' ').trim()}
        </Text>
      </View>
    </Pressable>
  )
}

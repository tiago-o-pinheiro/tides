import { memo } from 'react'
import { Text, View } from 'react-native'
import * as Haptics from 'expo-haptics'
import { radius, sizes, typography } from '@tides/styleguide'
import { ChromeGlyph, Pressable } from '@tides/ui'
import { useTheme } from '@tides/ui/theme'
import { useCappedLineHeight } from '../../../../../common/hooks/use-capped-line-height'
import { useTranslate } from '../../../../language'
import type { DiaryNight } from '../../../hooks/diary-night-view'
import { useNightFocus } from './hooks/use-night-focus'
import { stylesFor } from './styles'

const DREAM_PREVIEW_LINES = 2

type NightBandProps = {
  night: DiaryNight
  focused: boolean
  onOpenDream: (dreamId: string) => void
  onComposeDream: (nightDayKey: string) => void
}

const NightBandComponent = ({ night, focused, onOpenDream, onComposeDream }: NightBandProps) => {
  const t = useTranslate()
  const { colors, scheme } = useTheme()
  const styles = stylesFor(scheme)
  const bandRef = useNightFocus(focused)
  const previewLineHeight = useCappedLineHeight(typography.readingSmall.lineHeight, sizes.fontScaleCeiling.body)
  const isDoor = night.kind === 'door'

  const press = () => {
    if (night.pending) return
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => {})
    if (night.dreamId === null) onComposeDream(night.dayKey)
    else onOpenDream(night.dreamId)
  }

  return (
    <View style={styles.row}>
      <Pressable onPress={press} washRadius={radius.xl}>
        <View
          ref={bandRef}
          style={styles.band}
          accessible
          accessibilityRole="button"
          accessibilityLabel={
            isDoor ? `${night.eyebrow}, ${t('journey.night.door')}` : `${night.eyebrow}, ${night.word}, ${night.text}`
          }
          accessibilityHint={night.a11yLabel}
        >
          <View style={styles.headRow}>
            <Text
              style={styles.eyebrow}
              numberOfLines={1}
              maxFontSizeMultiplier={sizes.fontScaleCeiling.eyebrow}
            >
              {night.eyebrow}
            </Text>
            {isDoor ? (
              <View style={styles.door}>
                <Text style={styles.doorLabel} maxFontSizeMultiplier={sizes.fontScaleCeiling.chrome}>
                  {t('journey.night.door')}
                </Text>
                <ChromeGlyph name="write" size={sizes.dayPage.unfoldGlyph} color={colors.text.secondary} />
              </View>
            ) : (
              <Text
                style={styles.word}
                numberOfLines={1}
                maxFontSizeMultiplier={sizes.fontScaleCeiling.title}
              >
                {night.word}
              </Text>
            )}
          </View>
          {isDoor ? null : (
            <Text
              style={[styles.text, { lineHeight: previewLineHeight }]}
              numberOfLines={DREAM_PREVIEW_LINES}
              ellipsizeMode="tail"
              maxFontSizeMultiplier={sizes.fontScaleCeiling.body}
            >
              {night.text}
            </Text>
          )}
        </View>
      </Pressable>
    </View>
  )
}

export const NightBand = memo(NightBandComponent)

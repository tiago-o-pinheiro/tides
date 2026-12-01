import { useMemo } from 'react'
import * as Haptics from 'expo-haptics'
import { OpenMark, Plate, usePressWash } from '@tides/ui'
import { radius, sizes, typography } from '@tides/styleguide'
import { Pressable, Text, View } from 'react-native'
import Animated from 'react-native-reanimated'
import { WeeklySkyArt } from '../../../../../common/components/weekly-sky-art'
import { useCappedLineHeight } from '../../../../../common/hooks/use-capped-line-height'
import { useTranslate } from '../../../../language'
import { weekKeyFromIso } from '../../../lib/local-week'
import { firstSentence } from '../../lib/first-sentence'
import { ReadingSlotFrame } from '../reading-slot-frame'
import { useReadingOpen } from '../weekly-reading/hooks/use-reading-open'
import { splitParagraphs } from '../../../lib/paragraphs'
import { ReadingModal } from '../weekly-reading/reading-modal'
import type { WeeklyReadingProps } from '../weekly-reading/weekly-reading.types'
import { useReadingLinkPress } from './hooks/use-reading-link-press'
import { stylesFor } from './styles'
import { useTheme } from '@tides/ui/theme'

const PROSE_SCALE_CEILING = 1.6

export const ReadingVoice = (props: WeeklyReadingProps & { card?: boolean }) => {
  const { scheme } = useTheme()
  const styles = stylesFor(scheme)
  const { title, body, a11yHintOpen, reduceMotion } = props
  const t = useTranslate()
  const weekKey = useMemo(
    () => weekKeyFromIso(props.weekStartIso, new Date()),
    [props.weekStartIso],
  )
  const { washStyle, handlePressIn: handleWashIn, handlePressOut: handleWashOut } = usePressWash()
  const { linkStyle, handlePressIn, handlePressOut } = useReadingLinkPress(reduceMotion)
  const labelLineHeight = useCappedLineHeight(typography.label.lineHeight, sizes.fontScaleCeiling.chrome)
  const openingLineHeight = useCappedLineHeight(typography.voiceSmall.lineHeight, sizes.fontScaleCeiling.body)
  const weekLineHeight = useCappedLineHeight(typography.eyebrow.lineHeight, sizes.fontScaleCeiling.eyebrow)
  const cardTitleLineHeight = useCappedLineHeight(typography.title3.lineHeight, sizes.fontScaleCeiling.title)
  const { open, handleOpen, handleClose } = useReadingOpen()
  const opening = useMemo(() => splitParagraphs(body)[0] ?? '', [body])
  const lead = useMemo(() => firstSentence(opening), [opening])

  const handleCardPress = (): void => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => {})
    handleOpen()
  }

  if (props.card) {
    return (
      <View style={styles.card}>
        <Plate inset="none">
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={`${props.weekRange}. ${title}. ${opening}`}
            accessibilityHint={a11yHintOpen}
            onPress={handleCardPress}
            onPressIn={handleWashIn}
            onPressOut={handleWashOut}
          >
            <Animated.View pointerEvents="none" style={[styles.wash, washStyle]} />
            <WeeklySkyArt
              weekKey={weekKey}
              aspectRatio={sizes.astro.cardArtAspect}
              radius={radius['2xl']}
              topOnly
            />

            <View style={styles.cardContent}>
              <View style={styles.cardLabelRow}>
                <Text
                  style={[styles.cardLabel, { lineHeight: labelLineHeight }]}
                  maxFontSizeMultiplier={sizes.fontScaleCeiling.chrome}
                >
                  {t('echoes.sky.horoscope')}
                </Text>
                <OpenMark />
              </View>
              <Text
                style={[styles.cardWeek, { lineHeight: weekLineHeight }]}
                maxFontSizeMultiplier={sizes.fontScaleCeiling.eyebrow}
              >
                {props.weekRange}
              </Text>
              <Text
                style={[styles.cardTitle, { lineHeight: cardTitleLineHeight }]}
                numberOfLines={2}
                maxFontSizeMultiplier={sizes.fontScaleCeiling.title}
              >
                {title}
              </Text>
              <Text
                style={[styles.cardOpening, { lineHeight: openingLineHeight }]}
                numberOfLines={sizes.text.horoscopeLeadLines}
                ellipsizeMode="tail"
                maxFontSizeMultiplier={sizes.fontScaleCeiling.body}
              >
                {opening}
              </Text>
            </View>
          </Pressable>
        </Plate>
        <ReadingModal {...props} visible={open} onClose={handleClose} />
      </View>
    )
  }

  return (
    <View>
      <ReadingSlotFrame>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={`${title}. ${lead}`}
          accessibilityHint={a11yHintOpen}
          onPress={handleOpen}
          onPressIn={handlePressIn}
          onPressOut={handlePressOut}
        >
          <Text style={styles.lead} maxFontSizeMultiplier={PROSE_SCALE_CEILING}>
            {lead}
          </Text>
          <Animated.Text
            style={[styles.link, linkStyle]}
            maxFontSizeMultiplier={PROSE_SCALE_CEILING}
          >
            {t('notice.horoscope.read-whole')}
          </Animated.Text>
        </Pressable>
      </ReadingSlotFrame>

      <ReadingModal {...props} visible={open} onClose={handleClose} />
    </View>
  )
}

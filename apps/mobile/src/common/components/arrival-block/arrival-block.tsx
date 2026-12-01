import { useEffect } from 'react'
import { Platform, Pressable, Text, useWindowDimensions, View } from 'react-native'
import * as Haptics from 'expo-haptics'
import { delay, duration, sizes } from '@tides/styleguide'
import { Button, ChromeGlyph } from '@tides/ui'
import { useTheme } from '@tides/ui/theme'
import { useTranslate } from '../../../modules/language'
import { useReduceMotion } from '../../hooks/use-reduce-motion'
import { FadingBodyLine } from './fading-body-line'
import { Rise } from './rise'
import { useArrivalBodyLines } from './hooks/use-arrival-body-lines'
import { useArrivalOnce } from './hooks/use-arrival-once'
import { ARRIVAL_FONT_SCALE_CEILING, arrivalBodyLines } from './lib/arrival-slot-height'
import { fadeIndex } from './lib/last-line-fade'
import { stylesFor } from './styles'

type ArrivalBlockProps = {
  insightId: string
  title: string
  body: string
  onPress?: (() => void) | undefined
  onDevLongPress?: (() => void) | undefined
}

const DEV_LONG_PRESS_DELAY_MS = 1500

export const ArrivalBlock = ({
  insightId,
  title,
  body,
  onPress,
  onDevLongPress,
}: ArrivalBlockProps) => {
  const { scheme, colors } = useTheme()
  const styles = stylesFor(scheme)
  const t = useTranslate()
  const reduceMotion = useReduceMotion()
  const { fontScale } = useWindowDimensions()
  const { shouldFade, markSeen } = useArrivalOnce(insightId)
  const { lines, status, handleTextLayout } = useArrivalBodyLines(body)

  useEffect(() => {
    if (shouldFade) markSeen()
  }, [shouldFade, markSeen])

  const isQuiet = body.trim().length === 0
  const hasTitle = title.trim().length > 0 && title.trim() !== '—'
  const isTappable = onPress !== undefined
  const maxLines = arrivalBodyLines(fontScale, Platform.OS)

  const handleDevLongPress = () => {
    if (!__DEV__) return
    if (!onDevLongPress) return
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => {})
    onDevLongPress()
  }

  if (!hasTitle && isQuiet) return null

  const play = shouldFade && !reduceMotion
  const ready = status !== 'measuring'
  const fadeAt = fadeIndex(lines.length, maxLines)

  return (
    <View style={styles.root} accessibilityLiveRegion="polite">
      <Pressable
        onLongPress={__DEV__ && onDevLongPress ? handleDevLongPress : undefined}
        delayLongPress={DEV_LONG_PRESS_DELAY_MS}
        accessible
        accessibilityLabel={isQuiet ? title : `${title}. ${body}`}
      >
        <View
          style={styles.content}
          accessibilityElementsHidden
          importantForAccessibility="no-hide-descendants"
        >
          {ready ? (
            <Rise play={play} delayMs={delay.arrival.rule} durationMs={duration.arrivalRule}>
              <View style={styles.rule} />
            </Rise>
          ) : null}

          {ready && hasTitle ? (
            <Rise play={play} delayMs={delay.arrival.title} durationMs={duration.arrivalLine}>
              <Text
                style={styles.title}
                numberOfLines={1}
                ellipsizeMode="tail"
                maxFontSizeMultiplier={ARRIVAL_FONT_SCALE_CEILING.title}
              >
                {title}
              </Text>
            </Rise>
          ) : null}

          {isQuiet ? null : (
            <View style={styles.body}>
              <Text
                style={[styles.bodyText, styles.ghost]}
                onTextLayout={handleTextLayout}
                maxFontSizeMultiplier={ARRIVAL_FONT_SCALE_CEILING.body}
              >
                {body}
              </Text>

              {status === 'unmeasured' ? (
                <Rise
                  play={play}
                  delayMs={delay.arrival.lineBase}
                  durationMs={duration.arrivalLine}
                >
                  <Text
                    style={styles.bodyText}
                    numberOfLines={maxLines}
                    ellipsizeMode="tail"
                    maxFontSizeMultiplier={ARRIVAL_FONT_SCALE_CEILING.body}
                  >
                    {body}
                  </Text>
                </Rise>
              ) : null}

              {status === 'measured'
                ? lines.slice(0, maxLines).map((line, index) => (
                    <Rise
                      key={index}
                      play={play}
                      delayMs={delay.arrival.lineBase + index * delay.arrival.lineStep}
                      durationMs={duration.arrivalLine}
                    >
                      {index === fadeAt ? (
                        <FadingBodyLine text={line} />
                      ) : (
                        <Text
                          style={styles.bodyText}
                          numberOfLines={1}
                          ellipsizeMode="clip"
                          maxFontSizeMultiplier={ARRIVAL_FONT_SCALE_CEILING.body}
                        >
                          {line}
                        </Text>
                      )}
                    </Rise>
                  ))
                : null}
            </View>
          )}
        </View>
      </Pressable>

      {ready && isTappable ? (
        <Rise play={play} delayMs={delay.arrival.cue} durationMs={duration.arrivalCue}>
          <View style={styles.action}>
            <Button
              size="compact"
              label={t('today.arrival.open')}
              accessibilityHint={t('today.insight.card.a11y-hint')}
              onPress={onPress}
              trailingGlyph={
                <ChromeGlyph name="open" size={sizes.glyph.action} color={colors.text.secondary} />
              }
            />
          </View>
        </Rise>
      ) : null}
    </View>
  )
}

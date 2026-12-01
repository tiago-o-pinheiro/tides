import { Text, View } from 'react-native'
import { HELD_PLACE_FONT_SCALE_CEILING } from '@tides/styleguide'
import { useTheme } from '@tides/ui/theme'
import { moodOrbKeyAt } from '../../../../common/lib/mood-orb-keys'
import { useTranslate, type TranslateFn } from '../../../language'
import type { ResolvedPlace } from '../../lib/resolve-today-place'
import { CapsuleGlyph } from './capsule-glyph'
import { CapsuleHalf } from './capsule-half'
import { capsuleHalvesOf } from './lib/capsule-halves'
import { MoodMark } from './mood-mark'
import { stylesFor } from './styles'

type ContextCapsuleProps = {
  moodColorIdx: number
  moodWord: string
  intensityWord: string | null
  place: ResolvedPlace | null
  placePending?: boolean
  canAskPlace?: boolean
  onAskPlace?: (() => void) | undefined
  onPressMood?: (() => void) | undefined
}

const staticLabelOf = (moodLabel: string | null, placeLabel: string | null, t: TranslateFn): string => {
  if (moodLabel !== null && placeLabel !== null) return t('entry.capsule.a11y', { mood: moodLabel, place: placeLabel })
  return moodLabel ?? placeLabel ?? ''
}

export const ContextCapsule = ({
  moodColorIdx,
  moodWord,
  intensityWord,
  place,
  placePending = false,
  canAskPlace = false,
  onAskPlace,
  onPressMood,
}: ContextCapsuleProps) => {
  const { colors, scheme } = useTheme()
  const styles = stylesFor(scheme)
  const t = useTranslate()
  const moodLabel = intensityWord
    ? t('entry.capsule.mood', { mood: moodWord, intensity: intensityWord })
    : moodWord
  const moodInk = colors.journey.moodInk[moodOrbKeyAt(moodColorIdx) ?? 'neutral']
  const askPlace = canAskPlace ? onAskPlace : undefined
  const { holdsMoodHalf, holdsPlaceHalf } = capsuleHalvesOf({ moodWord, place, placePending, askPlace })
  const holdsOneHalf = holdsMoodHalf !== holdsPlaceHalf
  const interactive = (holdsMoodHalf && onPressMood !== undefined) || askPlace !== undefined
  const staticLabel = staticLabelOf(holdsMoodHalf ? moodLabel : null, place?.label ?? null, t)

  const moodContent = (
    <>
      <MoodMark moodColorIdx={moodColorIdx} />
      <Text
        style={[styles.moodText, { color: moodInk }]}
        numberOfLines={1}
        ellipsizeMode="tail"
        maxFontSizeMultiplier={HELD_PLACE_FONT_SCALE_CEILING}
      >
        {moodLabel}
      </Text>
      {onPressMood ? <CapsuleGlyph name="write" /> : null}
    </>
  )
  const moodHalfStyle = [styles.half, styles.moodHalf, holdsOneHalf ? styles.hugHalf : null]
  const placeHalfStyle = [styles.half, styles.placeHalf, holdsOneHalf ? styles.hugHalf : null]
  const placeQuestion = place
    ? {
        label: t('entry.place.from', { place: place.label }),
        a11yLabel: t('entry.place.ask.a11y', { place: place.label }),
        a11yHint: t('entry.place.ask.a11y-hint', { place: place.label }),
      }
    : {
        label: t('entry.place.ask.none'),
        a11yLabel: t('entry.place.ask.none.a11y'),
        a11yHint: t('entry.place.ask.none.a11y-hint'),
      }

  if (!holdsMoodHalf && !holdsPlaceHalf) return null

  return (
    <View
      style={[styles.capsule, holdsOneHalf ? styles.hugging : null]}
      accessible={!interactive}
      accessibilityLabel={interactive ? undefined : staticLabel}
    >
      <View style={styles.clip}>
        {!holdsMoodHalf ? null : onPressMood ? (
          <CapsuleHalf
            style={moodHalfStyle}
            accessibilityLabel={moodLabel}
            accessibilityHint={t('entry.capsule.mood.a11y-hint')}
            onPress={onPressMood}
          >
            {moodContent}
          </CapsuleHalf>
        ) : (
          <View style={moodHalfStyle}>{moodContent}</View>
        )}

        {holdsMoodHalf && holdsPlaceHalf ? <View style={styles.divider} /> : null}

        {holdsPlaceHalf && askPlace ? (
          <CapsuleHalf
            style={placeHalfStyle}
            accessibilityLabel={placeQuestion.a11yLabel}
            accessibilityHint={placeQuestion.a11yHint}
            onPress={askPlace}
          >
            <CapsuleGlyph name="place" />
            <Text
              style={styles.placeText}
              numberOfLines={1}
              ellipsizeMode="tail"
              maxFontSizeMultiplier={HELD_PLACE_FONT_SCALE_CEILING}
            >
              {placeQuestion.label}
            </Text>
          </CapsuleHalf>
        ) : null}

        {holdsPlaceHalf && !askPlace ? (
          <View style={placeHalfStyle}>
            {place ? (
              <Text
                style={styles.placeText}
                numberOfLines={1}
                ellipsizeMode="tail"
                maxFontSizeMultiplier={HELD_PLACE_FONT_SCALE_CEILING}
                accessibilityLabel={t(
                  place.source === 'live' ? 'entry.place.from.a11y.device' : 'entry.place.from.a11y.saved',
                  { place: place.label },
                )}
              >
                {t('entry.place.from', { place: place.label })}
              </Text>
            ) : null}
          </View>
        ) : null}
      </View>
    </View>
  )
}

import { Fragment, useMemo } from 'react'
import { Text, useWindowDimensions, View } from 'react-native'
import Animated from 'react-native-reanimated'
import { radius, sizes, HELD_PLACE_FONT_SCALE_CEILING } from '@tides/styleguide'
import { Glyph, PlatformFeature } from '@tides/ui'
import { WeeklySkyArt } from '../../../../../../common/components/weekly-sky-art'
import { ASTRO_ART } from '../../../../../../common/lib/astro-art'
import { PopupSheet } from '../../../../../../common/components/popup-scaffold'
import { useTranslate } from '../../../../../language'
import {
  HoroscopeShareTrigger,
  resolveShareLabelMotion,
  useSharePhase,
} from '../../../../components/horoscope-share-card'
import { horoscopeArtKey } from '../../../../lib/horoscope-art-key'
import { weekKeyFromIso } from '../../../../lib/local-week'
import { splitParagraphs } from '../../../../lib/paragraphs'
import type { WeeklyReadingProps } from '../weekly-reading.types'
import { stylesFor } from './styles'
import { useTheme } from '@tides/ui/theme'

const EYEBROW_FONT_SCALE_MAX = 1.6
const ELEMENT_FRAME_ASPECT = 3 / 2

type ReadingModalProps = WeeklyReadingProps & {
  visible: boolean
  onClose: () => void
}

export const ReadingModal = ({
  visible,
  onClose,
  eyebrow,
  title,
  body,
  weekRange,
  weekStartIso,
  constellationSign,
  dateLine,
  a11yLabel,
  reduceMotion,
}: ReadingModalProps) => {
  const { colors, scheme } = useTheme()
  const styles = stylesFor(scheme)
  const t = useTranslate()
  const { height: windowHeight, fontScale } = useWindowDimensions()
  const frameHeight = Math.floor(
    Math.min(sizes.astro.elementFrame, sizes.astro.frameMaxViewport * windowHeight) /
      Math.max(1, fontScale),
  )
  const { phase, setPhase } = useSharePhase()
  const artKey = useMemo(() => horoscopeArtKey(weekStartIso), [weekStartIso])
  const weekKey = useMemo(
    () => weekKeyFromIso(weekStartIso, new Date()),
    [weekStartIso],
  )
  const hasArtEmblem = ASTRO_ART.available && frameHeight >= sizes.astro.elementFrameMin
  const paragraphs = useMemo(() => splitParagraphs(body), [body])

  const phaseText =
    phase === 'preparing'
      ? t('notice.horoscope.share.preparing')
      : phase === 'failed'
        ? t('notice.horoscope.share.failed')
        : ''

  const identity = (
    <Fragment>
      <Text style={styles.eyebrow} maxFontSizeMultiplier={EYEBROW_FONT_SCALE_MAX}>
        {eyebrow}
      </Text>
      {dateLine === null ? null : (
        <Text style={styles.dateLine} maxFontSizeMultiplier={HELD_PLACE_FONT_SCALE_CEILING}>
          {dateLine}
        </Text>
      )}
    </Fragment>
  )

  const foot = (
    <Fragment>
      <Text style={styles.footNote} maxFontSizeMultiplier={EYEBROW_FONT_SCALE_MAX}>
        {t('notice.horoscope.card.ai-marker')}
      </Text>
      <Text style={styles.footDisclaimer} maxFontSizeMultiplier={EYEBROW_FONT_SCALE_MAX}>
        {t('notice.horoscope.card.disclaimer')}
      </Text>
    </Fragment>
  )

  const afterBody = (
    <Fragment>
      <Animated.Text
        key={phase}
        style={styles.sharePhase}
        maxFontSizeMultiplier={HELD_PLACE_FONT_SCALE_CEILING}
        {...resolveShareLabelMotion(reduceMotion)}
      >
        {phaseText}
      </Animated.Text>
      <View style={styles.shareRow}>
        <PlatformFeature name="astrology">
          <HoroscopeShareTrigger
            title={title}
            firstParagraph={paragraphs[0] ?? ''}
            weekRange={weekRange}
            artKey={artKey}
            phase={phase}
            setPhase={setPhase}
            reduceMotion={reduceMotion}
          />
        </PlatformFeature>
      </View>
    </Fragment>
  )

  return (
    <PopupSheet
      visible={visible}
      onClose={onClose}
      emblem={
        hasArtEmblem ? (
          <View style={{ width: frameHeight * ELEMENT_FRAME_ASPECT, height: frameHeight }}>
            <WeeklySkyArt
              weekKey={weekKey}
              height={frameHeight}
              radius={radius.xl}
            />
          </View>
        ) : constellationSign === 'default' ? null : (
          <Glyph
            name={constellationSign}
            size={sizes.almanac.popupRing}
            color={colors.text.tertiary}
          />
        )
      }
      identity={identity}
      title={title}
      body={body}
      foot={foot}
      afterBody={afterBody}
      a11yLabel={a11yLabel}
      closeA11yLabel={t('today.reflection-modal.close')}
    />
  )
}

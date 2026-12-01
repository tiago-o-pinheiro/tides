import { useMemo, type ReactNode } from 'react'
import { Pressable, Text, View } from 'react-native'
import { GestureDetector, type NativeGesture } from 'react-native-gesture-handler'
import Animated, { FadeIn, type SharedValue } from 'react-native-reanimated'
import { delay, duration, easing, sizes, typography } from '@tides/styleguide'
import { QuietAction } from '@tides/ui'
import { useTranslate } from '../../../../modules/language'
import { useCappedLineHeight } from '../../../hooks/use-capped-line-height'
import { useReduceMotion } from '../../../hooks/use-reduce-motion'
import { FadingLine } from '../fading-line'
import { useReadingFades } from '../hooks/use-reading-fades'
import { popupBodyIdentityEntering, popupBodyProseEntering } from './popup-body-entering'
import { closeWithHaptic } from '../lib/close-with-haptic'
import { type BodyRegister, type ReadingFadeBand } from '../popup-scaffold.types'
import { stylesFor } from '../styles'
import { useAfterBodyReveal } from './hooks/use-after-body-reveal'
import { useReadingEndReached } from './hooks/use-reading-end-reached'
import { useRegisterSettle } from './hooks/use-register-settle'
import { useTheme } from '@tides/ui/theme'

const BODY_FONT_SCALE_MAX = 1.4
const TITLE_FONT_SCALE_MAX = 1.3

type PopupBodyProps = {
  crown: ReactNode
  identity: ReactNode
  identityGap: number
  title: string
  body: string
  foot?: ReactNode
  afterBody?: ReactNode
  closeAction?: ReactNode
  a11yLabel: string
  closeA11yLabel: string
  onClose: () => void
  atTop: SharedValue<boolean>
  readingScrollGesture: NativeGesture
  titleGap: number
  titleBind: number
  readingMin: number
  readingFlex: 'grow' | 'shrink'
  readingBand?: ReadingFadeBand
  bodyRegister?: BodyRegister
  closeMarginTop: number
  closeMarginBottom: number
}

export const PopupBody = ({
  crown,
  identity,
  identityGap,
  title,
  body,
  foot,
  afterBody,
  closeAction,
  a11yLabel,
  closeA11yLabel,
  onClose,
  atTop,
  readingScrollGesture,
  titleGap,
  titleBind,
  readingMin,
  readingFlex,
  readingBand,
  bodyRegister = 'oracle',
  closeMarginTop,
  closeMarginBottom,
}: PopupBodyProps) => {
  const { scheme } = useTheme()
  const styles = stylesFor(scheme)
  const t = useTranslate()
  const reduceMotion = useReduceMotion()
  const hasTitle = title.trim().length > 0
  const essayLineHeight = useCappedLineHeight(
    typography.reading.lineHeight,
    BODY_FONT_SCALE_MAX,
  )
  const bodyStyle =
    bodyRegister === 'essay'
      ? [styles.essayBody, { lineHeight: essayLineHeight }]
      : bodyRegister === 'ink'
        ? styles.inkBody
        : styles.body
  const settleStyle = useRegisterSettle(bodyRegister, reduceMotion)

  const {
    scrollable,
    lines,
    bandLineHeight,
    geometry,
    handleLayout,
    handleContentSizeChange,
    handleBodyLayout,
    handleTextLayout,
    scrollHandler,
  } = useReadingFades({ atTop, reduceMotion })

  const endReached = useReadingEndReached(geometry, bandLineHeight)
  const afterBodyStyle = useAfterBodyReveal(endReached, reduceMotion)
  const fadesPerLine = scrollable && bandLineHeight > 0 && lines.length > 0
  const growsWithTheRoom = readingFlex === 'grow'

  /**
   * On the sheet the reading floor belongs to the prose, not to the box that
   * holds it: a box that cannot shrink pushes the close word past the sheet's
   * clipped edge, while floored prose inside a box that can just scrolls.
   */
  const readingStyle = useMemo(
    () =>
      growsWithTheRoom
        ? [styles.reading, { minHeight: readingMin }]
        : styles.readingShrink,
    [growsWithTheRoom, readingMin, styles],
  )

  const readingContentStyle = useMemo(
    () =>
      growsWithTheRoom
        ? [styles.readingContent, { paddingTop: titleBind }]
        : [
            styles.readingContent,
            { paddingTop: titleBind, minHeight: readingMin },
          ],
    [growsWithTheRoom, readingMin, titleBind, styles],
  )

  const identityEntering = popupBodyIdentityEntering(reduceMotion)
  const titleEntering = popupBodyProseEntering(reduceMotion)
  const bodyEntering = popupBodyProseEntering(reduceMotion)

  const closeEntering = reduceMotion
    ? FadeIn.duration(duration.normal)
    : FadeIn.duration(duration.normal).easing(easing.gentle).delay(delay.block)

  return (
    <>
      <Pressable
        accessible
        accessibilityRole="button"
        accessibilityLabel={a11yLabel}
        accessibilityHint={closeA11yLabel}
        style={styles.anchor}
        onPress={() => closeWithHaptic(onClose)}
      >
        <View
          style={styles.emblem}
          pointerEvents="none"
          accessibilityElementsHidden
          importantForAccessibility="no-hide-descendants"
        >
          {crown}
        </View>

        <Animated.View
          entering={identityEntering}
          style={[styles.identity, { marginTop: identityGap }]}
        >
          {identity}
        </Animated.View>

        {hasTitle ? (
          <Animated.View
            entering={titleEntering}
            style={[styles.titleBlock, { marginTop: titleGap }]}
          >
            <Text
              style={styles.title}
              accessibilityRole="header"
              accessibilityLabel={title}
              numberOfLines={sizes.text.modalTitleLines}
              ellipsizeMode="tail"
              maxFontSizeMultiplier={TITLE_FONT_SCALE_MAX}
            >
              {title}
            </Text>
          </Animated.View>
        ) : null}
      </Pressable>

      <View style={readingStyle}>
        <GestureDetector gesture={readingScrollGesture}>
          <Animated.ScrollView
            style={
              growsWithTheRoom ? styles.readingScroll : styles.readingScrollShrink
            }
            contentContainerStyle={readingContentStyle}
            onLayout={handleLayout}
            onContentSizeChange={handleContentSizeChange}
            onScroll={scrollHandler}
            scrollEventThrottle={16}
            scrollEnabled={scrollable}
            showsVerticalScrollIndicator={false}
            bounces={false}
            overScrollMode="never"
          >
            <Animated.View entering={bodyEntering} onLayout={handleBodyLayout}>
              <Animated.View style={settleStyle}>
                <Text
                  style={fadesPerLine ? [bodyStyle, styles.bodyGhost] : bodyStyle}
                  maxFontSizeMultiplier={BODY_FONT_SCALE_MAX}
                  onTextLayout={handleTextLayout}
                >
                  {body}
                </Text>

                {fadesPerLine
                  ? lines.map((line, index) => (
                      <FadingLine
                        key={index}
                        text={line.text}
                        top={line.top}
                        height={line.height}
                        bandLineHeight={bandLineHeight}
                        maxFontScale={BODY_FONT_SCALE_MAX}
                        textStyle={bodyStyle}
                        geometry={geometry}
                        {...(readingBand === undefined ? {} : { band: readingBand })}
                      />
                    ))
                  : null}
              </Animated.View>
            </Animated.View>
          </Animated.ScrollView>
        </GestureDetector>
      </View>

      {afterBody === undefined ? null : (
        <Animated.View
          style={[styles.afterBodySlot, afterBodyStyle]}
          pointerEvents={endReached ? 'auto' : 'none'}
          accessibilityElementsHidden={!endReached}
          importantForAccessibility={endReached ? 'auto' : 'no-hide-descendants'}
        >
          {afterBody}
        </Animated.View>
      )}

      {foot === undefined ? null : (
        <Animated.View entering={closeEntering} style={styles.foot}>
          {foot}
        </Animated.View>
      )}

      <Animated.View entering={closeEntering}>
        <View
          style={[
            styles.closePressable,
            { marginTop: closeMarginTop, marginBottom: closeMarginBottom },
          ]}
        >
          {closeAction === undefined ? (
            <QuietAction
              scale="chrome"
              maxFontSizeMultiplier={sizes.fontScaleCeiling.fixed}
              tone="tertiary"
              label={t('popup.action.close')}
              accessibilityLabel={closeA11yLabel}
              onPress={onClose}
            />
          ) : (
            closeAction
          )}
        </View>
      </Animated.View>
    </>
  )
}

import { useCallback, useMemo } from 'react'
import {
  Modal,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  View,
  useWindowDimensions,
  type TextStyle,
  type ViewStyle,
} from 'react-native'
import {
  Gesture,
  GestureDetector,
  GestureHandlerRootView,
} from 'react-native-gesture-handler'
import Animated, { FadeIn, useSharedValue } from 'react-native-reanimated'
import { BlurView } from 'expo-blur'
import * as Haptics from 'expo-haptics'
import { useSafeAreaInsets } from 'react-native-safe-area-context'
import { blurBy, delay, duration, easing, sizes } from '@tides/styleguide'
import { QuietAction } from '@tides/ui'
import { usePlatformFeature } from '@tides/ui/hooks/use-platform-feature'
import { privacyUrl, termsUrl } from '../../../core/constants/legal-urls'
import { useLanguage, useTranslate } from '../../../modules/language'
import { useModalDragDismiss } from '../../hooks/use-modal-drag-dismiss'
import { useOpenDocument } from '../../hooks/use-open-document'
import { useReduceMotion } from '../../hooks/use-reduce-motion'
import { FadingLine } from '../popup-scaffold/fading-line'
import { popupTopPad } from '../popup-scaffold/lib/popup-orb-size'
import { legalNoticeProseEntering } from './legal-notice-entering'
import { useReadingFadesMulti } from '../popup-scaffold/hooks/use-reading-fades-multi'
import { useModalMotion } from '../popup-scaffold/hooks/use-modal-motion'
import { LegalNoticeActions } from './legal-notice-actions'
import { LegalNoticeDeclineHaze } from './legal-notice-decline-haze'
import { useDeclineHaze } from './hooks/use-decline-haze'
import { useTermsChoice } from './hooks/use-terms-choice'
import {
  legalNoticeBandBlockIdFor,
  legalNoticeBlocksFor,
  roleOfBlock,
  type LegalNoticeBlockRole,
} from './legal-notice-blocks'
import { stylesFor } from './styles'
import { byScheme, useTheme } from '@tides/ui/theme'

const supportsDimezisBlur =
  Platform.OS === 'ios' ||
  (Platform.OS === 'android' && Number(Platform.Version) >= 31)

const TITLE_FONT_SCALE_MAX = 1.3
const LEAD_FONT_SCALE_MAX = 1.6
const GROUP_FONT_SCALE_MAX = 1.3

const blockTextStyleFor = byScheme((_colors, scheme): Record<LegalNoticeBlockRole, TextStyle> => {
  const styles = stylesFor(scheme)
  return {
    lead: styles.lead,
    group: styles.group,
    clause: styles.clause,
    coda: styles.clause,
  }
})

const blockGapStyleFor = byScheme((_colors, scheme): Record<LegalNoticeBlockRole, ViewStyle> => {
  const styles = stylesFor(scheme)
  return {
    lead: styles.gapLead,
    group: styles.gapGroup,
    clause: styles.gapClause,
    coda: styles.gapCoda,
  }
})

// Clauses carry no ceiling at all: GDPR Art. 12(1) "provided" is what forbids
// capping the scale of the text the notice exists to deliver.
const BLOCK_FONT_SCALE_MAX: Record<LegalNoticeBlockRole, number | undefined> = {
  lead: LEAD_FONT_SCALE_MAX,
  group: GROUP_FONT_SCALE_MAX,
  clause: undefined,
  coda: undefined,
}

type LegalNoticeModalProps = {
  visible: boolean
  holdsBirthData: boolean
  onDismiss: () => void
  onAccept: () => Promise<boolean>
  onNotNow: () => Promise<boolean>
  accepting: boolean
  decisionFailed: boolean
  showsDeclineHaze: boolean
}

export const LegalNoticeModal = ({
  visible,
  holdsBirthData,
  onDismiss,
  onAccept,
  onNotNow,
  accepting,
  decisionFailed,
  showsDeclineHaze,
}: LegalNoticeModalProps) => {
  const { isLight: isLightTheme, scheme } = useTheme()
  const BLOCK_GAP_STYLE = blockGapStyleFor(scheme)
  const BLOCK_TEXT_STYLE = blockTextStyleFor(scheme)
  const blur = blurBy[scheme]
  const styles = stylesFor(scheme)
  const t = useTranslate()
  const { language } = useLanguage()
  const astrologyCarried = usePlatformFeature('astrology')
  const blocks = useMemo(
    () => legalNoticeBlocksFor({ astrologyCarried, holdsBirthData }),
    [astrologyCarried, holdsBirthData],
  )
  const insets = useSafeAreaInsets()
  const { height: viewportHeight } = useWindowDimensions()
  const reduceMotion = useReduceMotion()
  const { failedToOpen, openDocument } = useOpenDocument()
  const { containerStyle, dragY, reducedMotion } = useModalMotion(visible)

  const atTop = useSharedValue(true)
  const {
    scrollable,
    lines,
    bandLineHeight,
    geometry,
    handleLayout,
    handleContentSizeChange,
    handleBodyLayout,
    handleBlockLayout,
    handleTextLayout,
    scrollHandler,
  } = useReadingFadesMulti({
    atTop,
    reduceMotion,
    bandBlockId: legalNoticeBandBlockIdFor(astrologyCarried),
  })

  const fadesPerLine = scrollable && bandLineHeight > 0 && lines.length > 0

  const handleDismiss = useCallback((): void => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => {})
    onDismiss()
  }, [onDismiss])

  const handleOpenPrivacy = useCallback((): void => {
    openDocument(privacyUrl(language))
  }, [language, openDocument])

  const handleOpenTerms = useCallback((): void => {
    openDocument(termsUrl(language))
  }, [language, openDocument])

  const hazeLine = t('legal.notice.declined.haze')
  const haze = useDeclineHaze({ visible, line: hazeLine, onFinished: onDismiss })
  const { handleAccept, handleNotNow } = useTermsChoice({
    onAccept,
    onNotNow,
    onDismiss,
    showsDeclineHaze,
    beginHaze: haze.begin,
  })

  const readingScrollGesture = useMemo(() => Gesture.Native(), [])

  const dragGesture = useModalDragDismiss({
    dragY,
    reducedMotion,
    onDismiss: handleDismiss,
    enabled: atTop,
    simultaneousWith: readingScrollGesture,
  })

  const titleEntering = legalNoticeProseEntering(delay.beat, reduceMotion)
  const bodyEntering = legalNoticeProseEntering(delay.step, reduceMotion)
  const chromeEntering = reduceMotion
    ? FadeIn.duration(duration.normal)
    : FadeIn.duration(duration.normal).easing(easing.gentle).delay(delay.block)

  return (
    <Modal
      transparent
      visible={visible}
      animationType="none"
      onRequestClose={handleDismiss}
      accessibilityViewIsModal
    >
      <GestureHandlerRootView style={styles.fill} onAccessibilityEscape={handleDismiss}>
        <Animated.View
          style={[styles.fill, containerStyle]}
          pointerEvents="box-none"
        >
          <BlurView
            intensity={Platform.OS === 'ios' ? blur.modal.ios : blur.modal.android}
            tint={isLightTheme ? 'light' : 'dark'}
            {...(supportsDimezisBlur
              ? { experimentalBlurMethod: 'dimezisBlurView' as const }
              : {})}
            style={StyleSheet.absoluteFill}
            pointerEvents="none"
          />
          <View
            style={[StyleSheet.absoluteFill, styles.warmTint]}
            pointerEvents="none"
          />

          <Pressable
            accessible={false}
            style={StyleSheet.absoluteFill}
            onPress={handleDismiss}
          />

          <View
            style={[
              styles.root,
              { paddingTop: insets.top + popupTopPad(viewportHeight) },
            ]}
            pointerEvents="box-none"
          >
            <GestureDetector gesture={dragGesture}>
              <View style={styles.column}>
                <Animated.View
                  style={[styles.fill, haze.contentStyle]}
                  pointerEvents={haze.active ? 'none' : 'auto'}
                  accessibilityElementsHidden={haze.active}
                  importantForAccessibility={haze.active ? 'no-hide-descendants' : 'auto'}
                >
                  <Animated.View entering={titleEntering} style={styles.titleBlock}>
                    <Text
                      style={styles.title}
                      accessibilityRole="header"
                      maxFontSizeMultiplier={TITLE_FONT_SCALE_MAX}
                    >
                      {t('legal.notice.title')}
                    </Text>
                  </Animated.View>

                  <View style={styles.reading}>
                    <GestureDetector gesture={readingScrollGesture}>
                      <Animated.ScrollView
                        style={styles.readingScroll}
                        contentContainerStyle={styles.readingContent}
                        onLayout={handleLayout}
                        onContentSizeChange={handleContentSizeChange}
                        onScroll={scrollHandler}
                        scrollEventThrottle={16}
                        scrollEnabled={scrollable}
                        showsVerticalScrollIndicator={false}
                        bounces={false}
                        overScrollMode="never"
                      >
                        <Animated.View
                          entering={bodyEntering}
                          onLayout={handleBodyLayout}
                        >
                          {blocks.map((block) => {
                            const label = t(block.id)
                            const scaleMax = BLOCK_FONT_SCALE_MAX[block.role]
                            return (
                              <View
                                key={block.id}
                                style={BLOCK_GAP_STYLE[block.role]}
                                onLayout={handleBlockLayout(block.id)}
                              >
                                <Text
                                  style={
                                    fadesPerLine
                                      ? [BLOCK_TEXT_STYLE[block.role], styles.ghost]
                                      : BLOCK_TEXT_STYLE[block.role]
                                  }
                                  onTextLayout={handleTextLayout(block.id)}
                                  {...(block.role === 'group'
                                    ? {
                                        accessibilityRole: 'header' as const,
                                        accessibilityLabel: label,
                                      }
                                    : {})}
                                  {...(scaleMax === undefined
                                    ? {}
                                    : { maxFontSizeMultiplier: scaleMax })}
                                >
                                  {label}
                                </Text>
                              </View>
                            )
                          })}

                          {fadesPerLine
                            ? lines.map((line, index) => {
                                const role =
                                  roleOfBlock.get(line.blockId) ?? 'clause'
                                const scaleMax = BLOCK_FONT_SCALE_MAX[role]
                                return (
                                  <FadingLine
                                    key={`${line.blockId}:${index}`}
                                    text={line.text}
                                    top={line.top}
                                    height={line.height}
                                    bandLineHeight={bandLineHeight}
                                    textStyle={BLOCK_TEXT_STYLE[role]}
                                    {...(scaleMax === undefined
                                      ? {}
                                      : { maxFontScale: scaleMax })}
                                    geometry={geometry}
                                  />
                                )
                              })
                            : null}
                        </Animated.View>
                      </Animated.ScrollView>
                    </GestureDetector>
                  </View>

                  <Animated.View entering={chromeEntering} style={styles.linksRow}>
                    <QuietAction
                      scale="chrome"
                      maxFontSizeMultiplier={sizes.fontScaleCeiling.fixed}
                      tone="secondary"
                      label={t('auth.terms.privacy-link')}
                      accessibilityHint={t('you.legal.open-hint')}
                      onPress={handleOpenPrivacy}
                    />
                    <QuietAction
                      scale="chrome"
                      maxFontSizeMultiplier={sizes.fontScaleCeiling.fixed}
                      tone="secondary"
                      label={t('auth.terms.terms-link')}
                      accessibilityHint={t('you.legal.open-hint')}
                      onPress={handleOpenTerms}
                    />
                  </Animated.View>

                  {failedToOpen ? (
                    <Animated.Text
                      entering={FadeIn.duration(duration.gentle).easing(easing.gentle)}
                      style={styles.failedNote}
                    >
                      {t('you.legal.failed')}
                    </Animated.Text>
                  ) : null}

                  <LegalNoticeActions
                    entering={chromeEntering}
                    accepting={accepting}
                    failed={decisionFailed}
                    onAccept={handleAccept}
                    onNotNow={handleNotNow}
                  />
                </Animated.View>

                {haze.active ? (
                  <LegalNoticeDeclineHaze
                    line={hazeLine}
                    heldForScreenReader={haze.heldForScreenReader}
                    onClose={onDismiss}
                  />
                ) : null}
              </View>
            </GestureDetector>
          </View>
        </Animated.View>
      </GestureHandlerRootView>
    </Modal>
  )
}

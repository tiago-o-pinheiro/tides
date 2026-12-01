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
import { blurBy, delay, duration, easing, revealTranslateY, spacing } from '@tides/styleguide'
import { Button, QuietAction } from '@tides/ui'
import { useTranslate } from '../../../modules/language'
import { useModalDragDismiss } from '../../hooks/use-modal-drag-dismiss'
import { useReduceMotion } from '../../hooks/use-reduce-motion'
import { FadingLine } from '../popup-scaffold/fading-line'
import { popupTopPad } from '../popup-scaffold/lib/popup-orb-size'
import { useReadingFadesMulti } from '../popup-scaffold/hooks/use-reading-fades-multi'
import { useModalMotion } from '../popup-scaffold/hooks/use-modal-motion'
import {
  TRIAL_ENDING_BAND_BLOCK_ID,
  TRIAL_ENDING_BLOCKS,
  roleOfTrialEndingBlock,
  type TrialEndingBlockRole,
} from './trial-ending-blocks'
import { TrialWholeMoonGlyph } from './trial-whole-moon-glyph'
import { stylesFor } from './styles'
import { byScheme, useTheme } from '@tides/ui/theme'

const supportsDimezisBlur =
  Platform.OS === 'ios' ||
  (Platform.OS === 'android' && Number(Platform.Version) >= 31)

const PROSE_FONT_SCALE_MAX = 1.6

const blockTextStyleFor = byScheme((_colors, scheme): Record<TrialEndingBlockRole, TextStyle> => {
  const styles = stylesFor(scheme)
  return {
    fact: styles.fact,
    stays: styles.stays,
    plus: styles.plus,
  }
})

const blockGapStyleFor = byScheme((_colors, scheme): Record<TrialEndingBlockRole, ViewStyle> => {
  const styles = stylesFor(scheme)
  return {
    fact: styles.gapFact,
    stays: styles.gapStays,
    plus: styles.gapPlus,
  }
})

const BLOCK_ENTER_DELAY: Record<TrialEndingBlockRole, number> = {
  fact: delay.beat,
  stays: delay.step,
  plus: delay.block,
}

type TrialEndingModalProps = {
  visible: boolean
  onSeePlans: () => void
  onStay: () => void
}

export const TrialEndingModal = ({
  visible,
  onSeePlans,
  onStay,
}: TrialEndingModalProps) => {
  const { isLight: isLightTheme, scheme } = useTheme()
  const BLOCK_GAP_STYLE = blockGapStyleFor(scheme)
  const BLOCK_TEXT_STYLE = blockTextStyleFor(scheme)
  const blur = blurBy[scheme]
  const styles = stylesFor(scheme)
  const t = useTranslate()
  const insets = useSafeAreaInsets()
  const { height: viewportHeight } = useWindowDimensions()
  const reduceMotion = useReduceMotion()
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
    bandBlockId: TRIAL_ENDING_BAND_BLOCK_ID,
  })

  const fadesPerLine = scrollable && bandLineHeight > 0 && lines.length > 0

  const handleStay = useCallback((): void => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => {})
    onStay()
  }, [onStay])

  const readingScrollGesture = useMemo(() => Gesture.Native(), [])

  const dragGesture = useModalDragDismiss({
    dragY,
    reducedMotion,
    onDismiss: handleStay,
    enabled: atTop,
    simultaneousWith: readingScrollGesture,
  })

  const buildProseEntering = (stepDelay: number) =>
    reduceMotion
      ? FadeIn.duration(duration.normal)
      : FadeIn.duration(duration.gentle)
          .easing(easing.gentle)
          .delay(stepDelay)
          .withInitialValues({ transform: [{ translateY: revealTranslateY }] })

  const chromeEntering = reduceMotion
    ? FadeIn.duration(duration.normal)
    : FadeIn.duration(duration.normal).easing(easing.gentle).delay(delay.block)

  return (
    <Modal
      transparent
      visible={visible}
      animationType="none"
      onRequestClose={handleStay}
      accessibilityViewIsModal
    >
      <GestureHandlerRootView style={styles.fill}>
        <Animated.View
          accessibilityRole="alert"
          accessibilityLabel={t('today.trial-ending.label')}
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
            onPress={handleStay}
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
                <View
                  style={styles.glyphBlock}
                  accessibilityElementsHidden
                  importantForAccessibility="no-hide-descendants"
                >
                  <TrialWholeMoonGlyph />
                </View>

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
                      <View onLayout={handleBodyLayout}>
                        {TRIAL_ENDING_BLOCKS.map((block) => (
                          <Animated.View
                            key={block.id}
                            entering={buildProseEntering(
                              BLOCK_ENTER_DELAY[block.role],
                            )}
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
                              maxFontSizeMultiplier={PROSE_FONT_SCALE_MAX}
                            >
                              {t(block.id)}
                            </Text>
                          </Animated.View>
                        ))}

                        {fadesPerLine
                          ? lines.map((line, index) => {
                              const role =
                                roleOfTrialEndingBlock.get(line.blockId) ?? 'fact'
                              return (
                                <FadingLine
                                  key={`${line.blockId}:${index}`}
                                  text={line.text}
                                  top={line.top}
                                  height={line.height}
                                  bandLineHeight={bandLineHeight}
                                  textStyle={BLOCK_TEXT_STYLE[role]}
                                  maxFontScale={PROSE_FONT_SCALE_MAX}
                                  geometry={geometry}
                                />
                              )
                            })
                          : null}
                      </View>
                    </Animated.ScrollView>
                  </GestureDetector>
                </View>

                <Animated.View entering={chromeEntering} style={styles.pillRow}>
                  <Button
                    label={t('today.trial-ending.cta')}
                    onPress={onSeePlans}
                  />
                </Animated.View>

                <Animated.View
                  entering={chromeEntering}
                  style={[
                    styles.stayRow,
                    { marginBottom: insets.bottom + spacing[6] },
                  ]}
                >
                  <QuietAction
                    tone="tertiary"
                    label={t('today.trial-ending.stay')}
                    onPress={onStay}
                    accessibilityLabel={t('today.trial-ending.stay')}
                  />
                </Animated.View>
              </View>
            </GestureDetector>
          </View>
        </Animated.View>
      </GestureHandlerRootView>
    </Modal>
  )
}

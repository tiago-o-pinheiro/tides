import {
  Children,
  useCallback,
  useEffect,
  useMemo,
  useRef,
  type ReactNode,
} from 'react'
import {
  Modal,
  Pressable,
  StatusBar,
  StyleSheet,
  Text,
  View,
  useWindowDimensions,
} from 'react-native'
import {
  Gesture,
  GestureDetector,
  GestureHandlerRootView,
} from 'react-native-gesture-handler'
import Animated, {
  useDerivedValue,
  useSharedValue,
} from 'react-native-reanimated'
import { useSafeAreaInsets } from 'react-native-safe-area-context'
import { sizes, spacing, typography } from '@tides/styleguide'
import { IconButton, SheetGrabber } from '@tides/ui'
import { useTheme } from '@tides/ui/theme'
import { useReadingFadesMulti } from '../../../../common/components/popup-scaffold/hooks/use-reading-fades-multi'
import { useMeasuredHeight } from '../../../../common/components/popup-scaffold/popup-sheet/hooks/use-measured-height'
import { useModalDragDismiss } from '../../../../common/hooks/use-modal-drag-dismiss'
import { useCappedLineHeight } from '../../../../common/hooks/use-capped-line-height'
import { useReduceMotion } from '../../../../common/hooks/use-reduce-motion'
import { FadingRow } from './fading-row'
import { useAuthSheetRise } from './hooks/use-auth-sheet-rise'
import { type AuthSheetLineBody } from './auth-sheet.types'
import { stylesFor } from './styles'

const TITLE_FONT_SCALE_MAX = 1.3
const RELEASE_DISTANCE = spacing[10]

type AuthSheetProps = {
  visible: boolean
  onClose: () => void
  title: string
  closeA11yLabel: string
  onBack?: () => void
  dismissLocked?: boolean
  leading?: ReactNode
  foot?: ReactNode
  lineBody?: AuthSheetLineBody
  children?: ReactNode
}

export const AuthSheet = ({
  visible,
  onClose,
  title,
  closeA11yLabel,
  onBack,
  dismissLocked = false,
  leading,
  foot,
  lineBody,
  children,
}: AuthSheetProps) => {
  const { scheme } = useTheme()
  const styles = stylesFor(scheme)
  const insets = useSafeAreaInsets()
  const { height: windowHeight } = useWindowDimensions()
  const reduceMotion = useReduceMotion()
  const maxHeight = windowHeight - sizes.authSheet.top

  const atTop = useSharedValue(true)
  const dragY = useSharedValue(0)
  const { height: sheetHeight, handleLayout: handleSheetLayout } =
    useMeasuredHeight()
  const { mounted, backdropStyle, sheetStyle } = useAuthSheetRise({
    visible,
    reduceMotion,
    sheetHeight,
    dragY,
    unmeasuredRise: maxHeight,
  })
  const titleLineHeight = useCappedLineHeight(
    typography.title3.lineHeight,
    TITLE_FONT_SCALE_MAX,
  )
  const rowLineHeight = useCappedLineHeight(
    typography.body.lineHeight,
    sizes.fontScaleCeiling.body,
  )
  const fade = useReadingFadesMulti({
    atTop,
    reduceMotion,
    bandBlockId: lineBody?.bandBlockId ?? '',
  })
  const { geometry, scrollable } = fade
  const fadesPerLine = scrollable && fade.bandLineHeight > 0 && fade.lines.length > 0

  const bodyRef = useRef<Animated.ScrollView>(null)
  const revealRow = useCallback(
    ({ top, height }: { top: number; height: number }) => {
      const target =
        top + height + spacing[4] - geometry.viewport.value
      if (target > geometry.scrollY.value) {
        bodyRef.current?.scrollTo({ y: target, animated: true })
      }
    },
    [geometry],
  )

  const isDragLocked = useSharedValue(dismissLocked)
  useEffect(() => {
    isDragLocked.value = dismissLocked
  }, [dismissLocked, isDragLocked])
  const dragEnabled = useDerivedValue(() => atTop.value && !isDragLocked.value)

  const bodyScrollGesture = useMemo(() => Gesture.Native(), [])
  const dragGesture = useModalDragDismiss({
    dragY,
    reducedMotion: reduceMotion,
    onDismiss: onClose,
    enabled: dragEnabled,
    simultaneousWith: bodyScrollGesture,
    releaseDistance: RELEASE_DISTANCE,
  })

  const handleRequestClose = () => {
    if (dismissLocked) return
    const leave = onBack ?? onClose
    leave()
  }

  return (
    <Modal
      transparent
      visible={mounted}
      animationType="none"
      onRequestClose={handleRequestClose}
      accessibilityViewIsModal
    >
      <GestureHandlerRootView style={styles.fill} onAccessibilityEscape={handleRequestClose}>
        {visible ? (
          <StatusBar
            barStyle={scheme === 'dark' ? 'light-content' : 'dark-content'}
            animated
          />
        ) : null}
        <Animated.View
          style={[StyleSheet.absoluteFill, styles.backdrop, backdropStyle]}
          pointerEvents="box-none"
        >
          <Pressable
            accessible={false}
            style={StyleSheet.absoluteFill}
            onPress={dismissLocked ? undefined : onClose}
          />
        </Animated.View>

        <View style={styles.host} pointerEvents="box-none">
          <GestureDetector gesture={dragGesture}>
            <Animated.View
              style={[styles.sheet, { maxHeight }, sheetStyle]}
              onLayout={handleSheetLayout}
            >
              <SheetGrabber />
              <View style={styles.column}>
                <View style={styles.header}>
                  {leading !== undefined ? (
                    <View style={styles.headerSide}>{leading}</View>
                  ) : null}
                  <Text
                    style={[styles.title, { lineHeight: titleLineHeight }]}
                    accessibilityRole="header"
                    numberOfLines={sizes.text.modalTitleLines}
                    ellipsizeMode="tail"
                    maxFontSizeMultiplier={TITLE_FONT_SCALE_MAX}
                  >
                    {title}
                  </Text>
                  <View style={styles.headerSide}>
                    <IconButton
                      glyph="close"
                      onPress={onClose}
                      accessibilityLabel={closeA11yLabel}
                    />
                  </View>
                </View>

                <GestureDetector gesture={bodyScrollGesture}>
                  <Animated.ScrollView
                    style={styles.bodyScroll}
                    contentContainerStyle={styles.bodyContent}
                    ref={bodyRef}
                    onLayout={fade.handleLayout}
                    onContentSizeChange={fade.handleContentSizeChange}
                    onScroll={fade.scrollHandler}
                    scrollEventThrottle={16}
                    scrollEnabled={scrollable}
                    showsVerticalScrollIndicator={false}
                    bounces={false}
                    overScrollMode="never"
                  >
                    {lineBody === undefined ? (
                      Children.toArray(children).map((child, index) => (
                        <FadingRow
                          key={index}
                          geometry={geometry}
                          bandLineHeight={rowLineHeight}
                          onFocusedWithin={revealRow}
                        >
                          {child}
                        </FadingRow>
                      ))
                    ) : (
                      <View style={styles.lineBody} onLayout={fade.handleBodyLayout}>
                        {lineBody.render({
                          lines: fade.lines,
                          geometry,
                          bandLineHeight: fade.bandLineHeight,
                          handleBlockLayout: fade.handleBlockLayout,
                          handleTextLayout: fade.handleTextLayout,
                          fadesPerLine,
                        })}
                      </View>
                    )}
                  </Animated.ScrollView>
                </GestureDetector>

                <View
                  style={[
                    styles.foot,
                    { paddingBottom: insets.bottom + spacing[4] },
                  ]}
                >
                  {foot}
                </View>
              </View>
            </Animated.View>
          </GestureDetector>
        </View>
      </GestureHandlerRootView>
    </Modal>
  )
}

import { useMemo, type ReactNode } from 'react'
import {
  Modal,
  Platform,
  Pressable,
  StyleSheet,
  View,
  type StyleProp,
  type ViewStyle,
} from 'react-native'
import {
  Gesture,
  GestureDetector,
  GestureHandlerRootView,
} from 'react-native-gesture-handler'
import Animated, { useSharedValue } from 'react-native-reanimated'
import { BlurView } from 'expo-blur'
import { useSafeAreaInsets } from 'react-native-safe-area-context'
import { blurBy, sizes, spacing } from '@tides/styleguide'
import { SheetGrabber } from '@tides/ui'
import { MoodOrb, GLOW_SIZE_MUL } from '../../mood-orb'
import { useModalDragDismiss } from '../../../hooks/use-modal-drag-dismiss'
import { useReduceMotion } from '../../../hooks/use-reduce-motion'
import { useLitOrbEntrance } from '../hooks/use-lit-orb-entrance'
import { closeWithHaptic } from '../lib/close-with-haptic'
import { POPUP_READING_MIN } from '../lib/popup-orb-size'
import { supportsBlurView } from '../lib/supports-blur'
import { PopupBody } from '../popup-body'
import { type BodyRegister } from '../popup-scaffold.types'
import { stylesFor as scaffoldStylesFor } from '../styles'
import { useMeasuredHeight } from './hooks/use-measured-height'
import { useSheetClamp } from './hooks/use-sheet-clamp'
import { useSheetRise } from './hooks/use-sheet-rise'
import {
  sheetOrbSize,
  SHEET_IDENTITY_GAP,
  SHEET_TITLE_BIND,
  SHEET_TITLE_GAP,
} from './lib/sheet-orb-size'
import { stylesFor } from './styles'
import { useTheme } from '@tides/ui/theme'

const SHEET_RELEASE_DISTANCE = spacing[10]
const NEUTRAL_MOOD_IDX = 2

type PopupSheetFit = 'floor' | 'content'

type PopupSheetProps = {
  visible: boolean
  onClose: () => void
  /** Omit only when `emblem` is given: the orb is the default crown. */
  moodIdx?: 0 | 1 | 2 | 3 | 4
  orbLit?: boolean
  orbPresenceStyle?: StyleProp<ViewStyle>
  /**
   * Replaces the orb. Passing `null` renders an empty slot on purpose — a
   * popup whose emblem is absent, not a popup that falls back to the orb.
   */
  emblem?: ReactNode
  identity: ReactNode
  /** Only read on the orb path, where it sizes the orb against the ceiling. */
  identityEstimate?: number
  title: string
  body: string
  bodyRegister?: BodyRegister
  /** A fixed strip under the body, above the close word. */
  foot?: ReactNode
  /** The last item inside the scrolling text body, after the final paragraph. */
  afterBody?: ReactNode
  /** Replaces the built-in close word; the anchor tap, drag, backdrop and Back still call `onClose`. */
  closeAction?: ReactNode
  a11yLabel: string
  closeA11yLabel: string
  /** `'content'` drops the sheet's viewport floor and the five-line reading floor; the ceiling still holds. */
  fit?: PopupSheetFit
}

export const PopupSheet = ({
  visible,
  onClose,
  moodIdx = NEUTRAL_MOOD_IDX,
  orbLit = false,
  orbPresenceStyle,
  emblem,
  identity,
  identityEstimate = 0,
  title,
  body,
  bodyRegister = 'oracle',
  foot,
  afterBody,
  closeAction,
  a11yLabel,
  closeA11yLabel,
  fit = 'floor',
}: PopupSheetProps) => {
  const { isLight: isLightTheme, scheme } = useTheme()
  const blur = blurBy[scheme]
  const scaffoldStyles = scaffoldStylesFor(scheme)
  const styles = stylesFor(scheme)
  const insets = useSafeAreaInsets()
  const reduceMotion = useReduceMotion()

  const atTop = useSharedValue(true)
  const dragY = useSharedValue(0)
  const { height: sheetHeight, handleLayout: handleSheetLayout } =
    useMeasuredHeight()
  const clamp = useSheetClamp()
  const fitsContent = fit === 'content'
  const sheetBounds = useMemo(
    () => (fitsContent ? { minHeight: 0, maxHeight: clamp.maxHeight } : clamp),
    [fitsContent, clamp],
  )
  const { mounted, backdropStyle, sheetStyle } = useSheetRise({
    visible,
    reduceMotion,
    sheetHeight,
    dragY,
    unmeasuredRise: clamp.maxHeight,
  })
  const { orbStyle, glowProgress } = useLitOrbEntrance(orbLit)

  const handleClosePress = (): void => {
    closeWithHaptic(onClose)
  }

  const readingScrollGesture = useMemo(() => Gesture.Native(), [])

  const dragGesture = useModalDragDismiss({
    dragY,
    reducedMotion: reduceMotion,
    onDismiss: handleClosePress,
    enabled: atTop,
    simultaneousWith: readingScrollGesture,
    releaseDistance: SHEET_RELEASE_DISTANCE,
  })

  const hasEmblem = emblem !== undefined
  const orbSize = sheetOrbSize(
    clamp.maxHeight,
    identityEstimate,
    title.trim().length > 0,
  )
  const orbBox = orbSize * GLOW_SIZE_MUL

  const crown = hasEmblem ? (
    emblem
  ) : (
    <Animated.View
      style={[
        scaffoldStyles.orbWrap,
        { width: orbBox, height: orbBox },
        orbLit ? orbStyle : orbPresenceStyle,
      ]}
    >
      <MoodOrb
        size={orbSize}
        moodIdx={moodIdx}
        awake
        glowing={orbLit}
        glowProgress={glowProgress}
      />
    </Animated.View>
  )

  return (
    <Modal
      transparent
      visible={mounted}
      animationType="none"
      onRequestClose={onClose}
      accessibilityViewIsModal
    >
      <GestureHandlerRootView style={styles.fill} onAccessibilityEscape={onClose}>
        <Animated.View
          style={[StyleSheet.absoluteFill, backdropStyle]}
          pointerEvents="box-none"
        >
          {supportsBlurView ? (
            <BlurView
              intensity={
                Platform.OS === 'ios' ? blur.modal.ios : blur.modal.android
              }
              tint={isLightTheme ? 'light' : 'dark'}
              experimentalBlurMethod="dimezisBlurView"
              style={StyleSheet.absoluteFill}
              pointerEvents="none"
            />
          ) : (
            <View
              style={[StyleSheet.absoluteFill, styles.backdropFallback]}
              pointerEvents="none"
            />
          )}
          <View
            style={[StyleSheet.absoluteFill, scaffoldStyles.warmTint]}
            pointerEvents="none"
          />
          <Pressable
            accessible={false}
            style={StyleSheet.absoluteFill}
            onPress={handleClosePress}
          />
        </Animated.View>

        <View style={styles.host} pointerEvents="box-none">
          <GestureDetector gesture={dragGesture}>
            <Animated.View
              style={[styles.sheet, sheetBounds, sheetStyle]}
              onLayout={handleSheetLayout}
            >
              {supportsBlurView ? (
                <BlurView
                  intensity={
                    Platform.OS === 'ios' ? blur.sheet.ios : blur.sheet.android
                  }
                  tint={isLightTheme ? 'light' : 'dark'}
                  experimentalBlurMethod="dimezisBlurView"
                  style={StyleSheet.absoluteFill}
                  pointerEvents="none"
                />
              ) : null}
              <View
                style={[
                  StyleSheet.absoluteFill,
                  supportsBlurView ? styles.glass : styles.glassFallback,
                ]}
                pointerEvents="none"
              />

              <View style={styles.content}>
                <View style={styles.column}>
                  <SheetGrabber />
                  <PopupBody
                    crown={crown}
                    identity={identity}
                    identityGap={
                      hasEmblem
                        ? SHEET_IDENTITY_GAP
                        : -orbSize / 2 + SHEET_IDENTITY_GAP
                    }
                    title={title}
                    body={body}
                    bodyRegister={bodyRegister}
                    {...(foot === undefined ? {} : { foot })}
                    {...(afterBody === undefined ? {} : { afterBody })}
                    {...(closeAction === undefined ? {} : { closeAction })}
                    a11yLabel={a11yLabel}
                    closeA11yLabel={closeA11yLabel}
                    onClose={onClose}
                    atTop={atTop}
                    readingScrollGesture={readingScrollGesture}
                    titleGap={SHEET_TITLE_GAP}
                    titleBind={SHEET_TITLE_BIND}
                    readingMin={fitsContent ? 0 : POPUP_READING_MIN}
                    readingFlex="shrink"
                    readingBand={sizes.readingFade.sheet}
                    closeMarginTop={spacing[5]}
                    closeMarginBottom={insets.bottom + spacing[5]}
                  />
                </View>
              </View>
            </Animated.View>
          </GestureDetector>
        </View>
      </GestureHandlerRootView>
    </Modal>
  )
}

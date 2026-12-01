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
import { blurBy, spacing } from '@tides/styleguide'
import { MoodOrb, GLOW_SIZE_MUL } from '../mood-orb'
import { useModalDragDismiss } from '../../hooks/use-modal-drag-dismiss'
import { useModalMotion } from './hooks/use-modal-motion'
import { useLitOrbEntrance } from './hooks/use-lit-orb-entrance'
import { usePopupOrbSize } from './hooks/use-popup-orb-size'
import { closeWithHaptic } from './lib/close-with-haptic'
import { supportsBlurView } from './lib/supports-blur'
import { PopupBody } from './popup-body'
import { StarField } from './star-field'
import { stylesFor } from './styles'
import { useTheme } from '@tides/ui/theme'

const NEUTRAL_MOOD_IDX = 2

type PopupScaffoldProps = {
  visible: boolean
  onClose: () => void
  /** Omit only when `emblem` is given: the star field still needs a tint. */
  moodIdx?: 0 | 1 | 2 | 3 | 4
  orbLit?: boolean
  orbPresenceStyle?: StyleProp<ViewStyle>
  /**
   * Replaces the orb. Passing `null` renders an empty slot on purpose — a
   * popup whose emblem is absent, not a popup that falls back to the orb.
   */
  emblem?: ReactNode
  identity: ReactNode
  identityEstimate: number
  title: string
  body: string
  /** A fixed strip under the body, above the close word. */
  foot?: ReactNode
  a11yLabel: string
  closeA11yLabel: string
}

export const PopupScaffold = ({
  visible,
  onClose,
  moodIdx = NEUTRAL_MOOD_IDX,
  orbLit = false,
  orbPresenceStyle,
  emblem,
  identity,
  identityEstimate,
  title,
  body,
  foot,
  a11yLabel,
  closeA11yLabel,
}: PopupScaffoldProps) => {
  const { isLight: isLightTheme, scheme } = useTheme()
  const blur = blurBy[scheme]
  const styles = stylesFor(scheme)
  const insets = useSafeAreaInsets()
  const { containerStyle, dragY, reducedMotion } = useModalMotion(visible)
  const hasTitle = title.trim().length > 0
  const { orbSize, topPad, readingMin, titleGap, titleBind } = usePopupOrbSize(
    identityEstimate,
    hasTitle,
  )
  const { orbStyle, glowProgress } = useLitOrbEntrance(orbLit)

  const atTop = useSharedValue(true)

  const handleClosePress = (): void => {
    closeWithHaptic(onClose)
  }

  const readingScrollGesture = useMemo(() => Gesture.Native(), [])

  const dragGesture = useModalDragDismiss({
    dragY,
    reducedMotion,
    onDismiss: handleClosePress,
    enabled: atTop,
    simultaneousWith: readingScrollGesture,
  })

  const hasEmblem = emblem !== undefined
  const orbBox = orbSize * GLOW_SIZE_MUL

  const crown = hasEmblem ? (
    emblem
  ) : (
    <Animated.View
      style={[
        styles.orbWrap,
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
      visible={visible}
      animationType="none"
      onRequestClose={onClose}
      accessibilityViewIsModal
    >
      <GestureHandlerRootView style={styles.fill} onAccessibilityEscape={onClose}>
        <Animated.View
          style={[styles.fill, containerStyle]}
          pointerEvents="box-none"
        >
          {supportsBlurView ? (
            <BlurView
              intensity={Platform.OS === 'ios' ? blur.modal.ios : blur.modal.android}
              tint={isLightTheme ? 'light' : 'dark'}
              experimentalBlurMethod="dimezisBlurView"
              style={StyleSheet.absoluteFill}
              pointerEvents="none"
            />
          ) : (
            <View
              style={[StyleSheet.absoluteFill, styles.blurFallback]}
              pointerEvents="none"
            />
          )}
          <View
            style={[StyleSheet.absoluteFill, styles.warmTint]}
            pointerEvents="none"
          />
          <StarField moodIdx={moodIdx} />

          <Pressable
            accessible={false}
            style={StyleSheet.absoluteFill}
            onPress={handleClosePress}
          />

          <View
            style={[styles.root, { paddingTop: insets.top + topPad }]}
            pointerEvents="box-none"
          >
            <GestureDetector gesture={dragGesture}>
              <View style={styles.column}>
                <PopupBody
                  crown={crown}
                  identity={identity}
                  identityGap={
                    hasEmblem ? spacing[4] : -orbSize / 2 + spacing[4]
                  }
                  title={title}
                  body={body}
                  {...(foot === undefined ? {} : { foot })}
                  a11yLabel={a11yLabel}
                  closeA11yLabel={closeA11yLabel}
                  onClose={onClose}
                  atTop={atTop}
                  readingScrollGesture={readingScrollGesture}
                  titleGap={titleGap}
                  titleBind={titleBind}
                  readingMin={readingMin}
                  readingFlex="grow"
                  closeMarginTop={spacing[6]}
                  closeMarginBottom={insets.bottom + spacing[6]}
                />
              </View>
            </GestureDetector>
          </View>
        </Animated.View>
      </GestureHandlerRootView>
    </Modal>
  )
}

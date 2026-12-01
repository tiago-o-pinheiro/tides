import {
  Modal,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
  type NativeScrollEvent,
  type NativeSyntheticEvent,
} from 'react-native'
import {
  Gesture,
  GestureDetector,
  GestureHandlerRootView,
} from 'react-native-gesture-handler'
import Animated, { useSharedValue } from 'react-native-reanimated'
import { BlurView } from 'expo-blur'
import * as Haptics from 'expo-haptics'
import { blurBy, sizes } from '@tides/styleguide'
import { QuietAction } from '@tides/ui'
import { useTranslate } from '../../../modules/language'
import { useModalDragDismiss } from '../../hooks/use-modal-drag-dismiss'
import { useModalMotion } from '../popup-scaffold/hooks/use-modal-motion'
import { TrialCrescentGlyph } from './trial-crescent-glyph'
import { stylesFor } from './styles'
import { useTheme } from '@tides/ui/theme'

type TrialWelcomeModalProps = {
  visible: boolean
  onClose: () => void
  astrologyEnabled: boolean
}

const supportsDimezisBlur =
  Platform.OS === 'ios' ||
  (Platform.OS === 'android' && Number(Platform.Version) >= 31)

const SCROLL_TOP_EPSILON = 1

export const TrialWelcomeModal = ({ visible, onClose, astrologyEnabled }: TrialWelcomeModalProps) => {
  const { isLight: isLightTheme, scheme } = useTheme()
  const blur = blurBy[scheme]
  const styles = stylesFor(scheme)
  const t = useTranslate()
  const { containerStyle, dragY, reducedMotion } = useModalMotion(visible)
  const atTop = useSharedValue(true)

  const handleClosePress = (): void => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => {})
    onClose()
  }

  const handleScroll = (event: NativeSyntheticEvent<NativeScrollEvent>): void => {
    atTop.value = event.nativeEvent.contentOffset.y <= SCROLL_TOP_EPSILON
  }

  const dragGesture = useModalDragDismiss({
    dragY,
    reducedMotion,
    onDismiss: handleClosePress,
    enabled: atTop,
  })

  const composedGesture = Gesture.Simultaneous(dragGesture, Gesture.Native())

  return (
    <Modal
      transparent
      visible={visible}
      animationType="none"
      onRequestClose={onClose}
      accessibilityViewIsModal
    >
      <GestureHandlerRootView style={styles.fill}>
        <Pressable
          accessible={false}
          style={styles.backdropPressable}
          onPress={handleClosePress}
        >
          <Animated.View
            accessibilityRole="alert"
            accessibilityLabel={t('today.trial-welcome.label')}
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

            <View style={styles.centerWrap} pointerEvents="box-none">
              <GestureDetector gesture={composedGesture}>
                <ScrollView
                  style={styles.scroll}
                  contentContainerStyle={styles.scrollContent}
                  onScroll={handleScroll}
                  scrollEventThrottle={16}
                  bounces={false}
                  showsVerticalScrollIndicator={false}
                >
                  <Pressable
                    accessibilityRole="button"
                    accessibilityHint={t('today.trial-welcome.close')}
                    style={styles.column}
                    onPress={handleClosePress}
                  >
                    <View
                      style={styles.glyphWrap}
                      accessibilityElementsHidden
                      importantForAccessibility="no-hide-descendants"
                    >
                      <TrialCrescentGlyph />
                    </View>

                    <Text
                      style={styles.title}
                      accessibilityRole="header"
                      maxFontSizeMultiplier={1.4}
                    >
                      {t('today.trial-welcome.title')}
                    </Text>

                    <Text style={styles.opening} maxFontSizeMultiplier={1.6}>
                      {t('today.trial-welcome.opening')}
                    </Text>

                    <View style={styles.depthGroup}>
                      <Text
                        style={[styles.depth, styles.depthFirst]}
                        maxFontSizeMultiplier={1.6}
                      >
                        {t(astrologyEnabled
                          ? 'today.trial-welcome.depth-sky'
                          : 'today.trial-welcome.depth-sky.layerOff')}
                      </Text>
                      <View style={styles.dot} />
                      <Text
                        style={[styles.depth, styles.depthNext]}
                        maxFontSizeMultiplier={1.6}
                      >
                        {t('today.trial-welcome.depth-reflection')}
                      </Text>
                      <View style={styles.dot} />
                      <Text
                        style={[styles.depth, styles.depthNext]}
                        maxFontSizeMultiplier={1.6}
                      >
                        {t('today.trial-welcome.depth-patterns')}
                      </Text>
                    </View>

                    <Text style={styles.after} maxFontSizeMultiplier={1.6}>
                      {t('today.trial-welcome.after')}
                    </Text>

                    <View style={styles.ctaWrap}>
                      <QuietAction
                        scale="chrome"
                        maxFontSizeMultiplier={sizes.fontScaleCeiling.fixed}
                        tone="tertiary"
                        label={t('today.trial-welcome.close')}
                        onPress={onClose}
                      />
                    </View>
                  </Pressable>
                </ScrollView>
              </GestureDetector>
            </View>
          </Animated.View>
        </Pressable>
      </GestureHandlerRootView>
    </Modal>
  )
}

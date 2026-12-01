import { useCallback, useEffect, useMemo } from 'react'
import { Platform, StyleSheet, View } from 'react-native'
import { Gesture, GestureDetector } from 'react-native-gesture-handler'
import Animated from 'react-native-reanimated'
import { useSafeAreaInsets } from 'react-native-safe-area-context'
import { BlurView } from 'expo-blur'
import { blurBy, spacing } from '@tides/styleguide'
import {
  blurExperimentalProps,
  supportsDimezisBlur,
} from '../../../common/lib/blur-support'
import { useTranslate } from '../../language'
import { preloadNotificationsRuntime, useDevTestNotification } from '../../notifications'
import { SettingsDetail } from './components/details'
import { SettingsSectionList } from './components/settings-section-list'
import { SettingsTopEdge } from './components/settings-top-edge'
import { useRowSaveState } from './hooks/use-row-save-state'
import { useSettingsStage } from './hooks/use-settings-stage'
import { useSettingsSurface } from './hooks/use-settings-surface'
import { stylesFor } from './styles'
import type { SettingsDetailRoute } from './tree/settings-sections.types'
import { useTheme } from '@tides/ui/theme'

type SettingsCanvas = 'today' | 'journey' | 'notice'

export type SettingsListViewProps = {
  onClose: () => void
  onDismissStart?: () => void
  canvas: SettingsCanvas
  onOpenPaywall?: () => void
  initialDetail?: SettingsDetailRoute
  detailIsRoot?: boolean
}

export const SettingsListView = ({
  onClose,
  onDismissStart,
  canvas,
  onOpenPaywall,
  initialDetail,
  detailIsRoot = false,
}: SettingsListViewProps) => {
  const { colors, isLight: isLightTheme, scheme } = useTheme()
  const styles = stylesFor(scheme)
  const t = useTranslate()
  const insets = useSafeAreaInsets()
  const rowSaveState = useRowSaveState()
  const devTestNotification = useDevTestNotification(t)

  useEffect(() => {
    preloadNotificationsRuntime()
  }, [])

  const { detail, stagePhase, target, openDetail, closeDetail, stage } =
    useSettingsStage(initialDetail ? { initialDetail } : {})

  const atRootDetail = detailIsRoot && detail?.kind === initialDetail?.kind
  const backToParent = useCallback(() => {
    if (detailIsRoot && initialDetail) openDetail(initialDetail)
    else closeDetail()
  }, [detailIsRoot, initialDetail, openDetail, closeDetail])

  const listNativeGesture = useMemo(() => Gesture.Native(), [])

  const { surfaceStyle, dismiss, dragGesture, scrollHandler } =
    useSettingsSurface({
      onClose,
      target,
      detailIsRoot: atRootDetail,
      closeDetail: backToParent,
      listNativeGesture,
      ...(onDismissStart ? { onDismissStart } : {}),
    })

  const handleDetailBack = useCallback(() => {
    if (atRootDetail) {
      dismiss()
      return
    }
    backToParent()
  }, [atRootDetail, dismiss, backToParent])

  const scrimColor =
    canvas === 'notice'
      ? colors.material.settingsScrimSoft
      : colors.material.settingsScrim

  return (
    <Animated.View style={[styles.root, surfaceStyle]}>
      {supportsDimezisBlur ? (
        <>
          <BlurView
            intensity={
              Platform.OS === 'ios'
                ? blurBy[scheme].settings.ios
                : blurBy[scheme].settings.android
            }
            tint={isLightTheme ? 'light' : 'dark'}
            {...blurExperimentalProps}
            style={StyleSheet.absoluteFill}
          />
          <View
            pointerEvents="none"
            style={[StyleSheet.absoluteFill, { backgroundColor: scrimColor }]}
          />
          <View pointerEvents="none" style={styles.blurHairline} />
        </>
      ) : (
        <View pointerEvents="none" style={styles.fallbackFill} />
      )}

      <View style={[styles.content, { paddingTop: insets.top }]}>
        <GestureDetector gesture={dragGesture}>
          <View style={styles.stageContainer}>
            <Animated.View
              style={[styles.stageLayer, stage.listStyle]}
              pointerEvents={stagePhase === 'detail' ? 'none' : 'auto'}
            >
              <SettingsTopEdge
                t={t}
                onDone={dismiss}
                {...(devTestNotification ? { onDevLongPress: devTestNotification } : {})}
              />
              <GestureDetector gesture={listNativeGesture}>
                <Animated.ScrollView
                  style={styles.listScroll}
                  contentContainerStyle={[
                    styles.listContent,
                    { paddingBottom: insets.bottom + spacing[6] },
                  ]}
                  onScroll={scrollHandler}
                  scrollEventThrottle={16}
                  showsVerticalScrollIndicator={false}
                >
                  <SettingsSectionList
                    rowSaveState={rowSaveState}
                    onOpenDetail={openDetail}
                    {...(onOpenPaywall ? { onOpenPaywall } : {})}
                  />
                </Animated.ScrollView>
              </GestureDetector>
            </Animated.View>

            <Animated.View
              style={[styles.stageLayer, stage.detailStyle]}
              pointerEvents={stagePhase === 'detail' ? 'auto' : 'none'}
            >
              {detail ? (
                <SettingsDetail
                  route={detail}
                  onBack={handleDetailBack}
                  onOpenDetail={openDetail}
                  dismissSurface={dismiss}
                  detailIsRoot={atRootDetail}
                  rowSaveState={rowSaveState}
                />
              ) : null}
            </Animated.View>
          </View>
        </GestureDetector>
      </View>
    </Animated.View>
  )
}

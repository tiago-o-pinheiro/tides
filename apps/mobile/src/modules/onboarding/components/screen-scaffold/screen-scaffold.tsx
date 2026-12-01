import { type ReactNode } from 'react'
import { StyleSheet, View, type ViewStyle } from 'react-native'
import Animated from 'react-native-reanimated'
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context'
import { sizes, spacing } from '@tides/styleguide'
import { HeadEdgeFalloff } from '@tides/ui'
import { useTheme } from '@tides/ui/theme'
import { useTimeOfDayRefresh } from '../../../../core/app/hooks/use-time-of-day-refresh'
import { useFooterReserve } from '../../hooks/use-footer-reserve'
import { resolveScrollOcclusion } from '../../lib/resolve-scroll-occlusion'
import { OnboardingAtmosphere } from '../onboarding-atmosphere'
import { Wordmark } from '../wordmark'
import { useOnbTheme, type OnbMode } from '../onboarding.theme'
import { FooterLayoutProvider } from '../footer-layout.context'
import { useHeadFalloff } from './hooks/use-head-falloff'


type ContentGravity = 'centre' | 'bottom' | 'top'

type ScreenScaffoldProps = {
  mode?: OnbMode
  showWordmark?: boolean
  heading?: ReactNode
  sub?: ReactNode
  children?: ReactNode
  footer?: ReactNode
  leading?: ReactNode
  topInset?: number
  extraReserve?: number
  contentGravity?: ContentGravity
}

export const ScreenScaffold = ({
  mode = 'dark',
  showWordmark = false,
  heading,
  sub,
  children,
  footer,
  leading,
  topInset = spacing[14],
  extraReserve = 0,
  contentGravity = 'centre',
}: ScreenScaffoldProps) => {
  const { footerReserve, onFooterLayout } = useFooterReserve(extraReserve)
  const insets = useSafeAreaInsets()
  const th = useOnbTheme(mode)
  const { colors, isLight } = useTheme()
  const timeOfDay = useTimeOfDayRefresh()
  const headFalloffColor =
    mode === 'dark' && !isLight ? colors.atmosphere[timeOfDay].a : th.canvasGradient
  const { onScroll, headStyle } = useHeadFalloff()
  const contentReserve = footerReserve + extraReserve
  const occludedByFooter = resolveScrollOcclusion(contentReserve, extraReserve)

  return (
    <View style={styles.root}>
      <OnboardingAtmosphere mode={mode}>
        <SafeAreaView style={styles.safe} edges={['top', 'bottom']}>
          <Animated.ScrollView
            style={[styles.scroll, { marginBottom: occludedByFooter }]}
            contentContainerStyle={styles.scrollContent}
            bounces={false}
            keyboardShouldPersistTaps="handled"
            keyboardDismissMode="none"
            showsVerticalScrollIndicator={false}
            onScroll={onScroll}
            scrollEventThrottle={16}
          >
            {showWordmark ? (
              <View style={[styles.wordmark, { paddingTop: topInset }]}>
                <Wordmark mode={mode} />
              </View>
            ) : (
              <View style={{ height: topInset }} />
            )}

            {heading ? (
              <View
                style={{ marginTop: showWordmark ? spacing[10] : 0 }}
              >
                {heading}
              </View>
            ) : null}

            {sub ? <View style={styles.sub}>{sub}</View> : null}

            <View
              style={[styles.center, { paddingBottom: contentReserve - occludedByFooter }]}
            >
              <View style={blockGravity[contentGravity]}>{children}</View>
            </View>
          </Animated.ScrollView>
        </SafeAreaView>
        <Animated.View
          pointerEvents="none"
          style={[styles.head, { top: insets.top }, headStyle]}
        >
          <HeadEdgeFalloff
            color={headFalloffColor}
            height={sizes.onboardingHeadFalloff}
            solidThrough={sizes.onboardingHeadChrome / sizes.onboardingHeadFalloff}
          />
        </Animated.View>
        {leading ? (
          <View style={[styles.leading, { top: insets.top + spacing[2] }]}>
            {leading}
          </View>
        ) : null}
        <FooterLayoutProvider value={onFooterLayout}>{footer}</FooterLayoutProvider>
      </OnboardingAtmosphere>
    </View>
  )
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
  },
  safe: {
    flex: 1,
  },
  scroll: {
    flex: 1,
  },
  scrollContent: {
    flexGrow: 1,
  },
  wordmark: {
    alignItems: 'center',
  },
  sub: {
    marginTop: spacing[3],
  },
  head: {
    position: 'absolute',
    left: 0,
    right: 0,
    height: sizes.onboardingHeadFalloff,
  },
  leading: {
    position: 'absolute',
    left: spacing[6],
    zIndex: 1,
  },
  center: {
    flexGrow: 1,
    flexDirection: 'column',
  },
  centerBlockCentre: {
    marginTop: 'auto',
    marginBottom: 'auto',
  },
  centerBlockBottom: {
    marginTop: 'auto',
  },
})

const blockGravity: Record<ContentGravity, ViewStyle | undefined> = {
  centre: styles.centerBlockCentre,
  bottom: styles.centerBlockBottom,
  top: undefined,
}

import { useContext, type ReactNode } from 'react'
import { StyleSheet, View, type LayoutChangeEvent } from 'react-native'
import Animated from 'react-native-reanimated'
import { useSafeAreaInsets } from 'react-native-safe-area-context'
import { duration, layout, sizes, spacing } from '@tides/styleguide'
import { FooterApron, FooterEdgeFalloff } from '@tides/ui'
import { useFooterHazeClearance } from '../../hooks/use-footer-haze-clearance'
import { resolveFooterSeat } from '../../lib/resolve-footer-seat'
import { useOnbTheme, type OnbMode } from '../onboarding.theme'
import { FooterLayoutContext } from '../footer-layout.context'
import { useFooterRide } from './hooks/use-footer-ride'


type PairedFooterProps = {
  children: ReactNode
  keyboardCushion?: number
  keyboardMs?: number
  mode?: OnbMode
}

export const PairedFooter = ({
  children,
  keyboardCushion = 0,
  keyboardMs = duration.slow,
  mode = 'dark',
}: PairedFooterProps) => {
  const insets = useSafeAreaInsets()
  const th = useOnbTheme(mode)
  const reportFooterLayout = useContext(FooterLayoutContext)
  const lift = resolveFooterSeat(keyboardCushion) + keyboardCushion + insets.bottom
  const ride = useFooterRide(lift, keyboardMs)
  const clearHaze = useFooterHazeClearance(lift)
  const onFooterLayout = (event: LayoutChangeEvent) => {
    reportFooterLayout(event)
    clearHaze(event)
  }

  return (
    <>
      <FooterApron color={th.canvas} height={ride} />
      <Animated.View onLayout={onFooterLayout} style={[styles.root, { bottom: ride }]}>
        <View
          pointerEvents="none"
          style={[styles.ground, { backgroundColor: th.canvas }]}
        />
        <FooterEdgeFalloff color={th.canvas} height={sizes.onboardingFooterFalloff} />
        <View style={styles.inner}>{children}</View>
      </Animated.View>
    </>
  )
}

const styles = StyleSheet.create({
  root: {
    position: 'absolute',
    left: 0,
    right: 0,
    paddingTop: sizes.onboardingFooterFalloff,
  },
  ground: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    top: sizes.onboardingFooterFalloff,
  },
  inner: {
    paddingHorizontal: layout.screenGutter,
    flexDirection: 'column',
    alignItems: 'stretch',
    gap: spacing[3],
  },
  slot: {
    minHeight: sizes.button.height.standard,
    alignItems: 'center',
    justifyContent: 'center',
  },
})

export const footerSlot = styles.slot

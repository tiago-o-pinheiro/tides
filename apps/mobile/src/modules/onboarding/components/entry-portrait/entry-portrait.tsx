import { Image, StatusBar, StyleSheet, View, useWindowDimensions } from 'react-native'
import Animated, { FadeIn } from 'react-native-reanimated'
import { useSafeAreaInsets } from 'react-native-safe-area-context'
import { duration, easing, sizes } from '@tides/styleguide'
import { useTheme } from '@tides/ui/theme'
import { useReduceMotion } from '../../../../common/hooks/use-reduce-motion'
import {
  PORTRAIT_SOURCES,
  barStyleOverBand,
  type ImageBand,
} from '../../../../common/lib/image-cell'
import { PORTRAIT_ASPECT, PORTRAIT_SKY_SHARE } from './portrait-offset'

type EntryPortraitProps = {
  band: ImageBand
  offset?: number
  panelTop?: number
}

export const entryPortraitHeight = (width: number, topInset: number) =>
  width * PORTRAIT_ASPECT + topInset

export const EntryPortrait = ({ band, offset = 0, panelTop = 0 }: EntryPortraitProps) => {
  const { width } = useWindowDimensions()
  const insets = useSafeAreaInsets()
  const { colors } = useTheme()
  const reduceMotion = useReduceMotion()
  const naturalHeight = entryPortraitHeight(width, insets.top)
  const height = Math.max(naturalHeight, panelTop + sizes.signin.panelRadius - offset)
  const skyHeight = offset + naturalHeight * PORTRAIT_SKY_SHARE
  const entering = reduceMotion
    ? FadeIn.duration(duration.normal)
    : FadeIn.duration(duration.background).easing(easing.gentle)

  return (
    <>
      <StatusBar barStyle={barStyleOverBand(band)} />
      <View
        pointerEvents="none"
        style={[styles.root, { width, height: skyHeight, top: 0, backgroundColor: colors.signinSky[band] }]}
      />
      <Animated.View
        entering={entering}
        pointerEvents="none"
        accessible={false}
        accessibilityElementsHidden
        importantForAccessibility="no-hide-descendants"
        style={[styles.root, { width, height, top: offset }]}
      >
        <Image
          source={PORTRAIT_SOURCES[band]}
          resizeMode="cover"
          fadeDuration={0}
          style={{ width, height }}
        />
      </Animated.View>
    </>
  )
}

const styles = StyleSheet.create({
  root: {
    position: 'absolute',
    left: 0,
  },
})

import { useEffect, useState } from 'react'
import { Image, StyleSheet, View } from 'react-native'
import Animated, { useAnimatedStyle, useSharedValue, withTiming } from 'react-native-reanimated'
import { LinearGradient } from 'expo-linear-gradient'
import { duration, easing, opacity, sizes } from '@tides/styleguide'
import { useTheme } from '@tides/ui/theme'
import { alpha } from '@tides/utils'
import { ASTRO_ART, weeklySkyArtKey } from '../../lib/astro-art'
import { useReduceMotion } from '../../hooks/use-reduce-motion'
import { useWeeklySkyImageSource } from '../../hooks/use-weekly-sky-image-source'
import { currentLocalWeek, localWeekKey } from '../../../modules/tides/lib/local-week'
import { AstroArt, type AstroArtProps } from '../astro-art'
import { styles } from './styles'

export type WeeklySkyArtProps = Omit<AstroArtProps, 'artKey' | 'ownsStatusBar'> & {
  weekKey: string | null
}

export const WeeklySkyArt = ({ weekKey, fade = 'none', ...frame }: WeeklySkyArtProps) => {
  const { height, aspectRatio, radius = 0, topOnly = false } = frame
  const { colors, scheme } = useTheme()
  const reduceMotion = useReduceMotion()
  const source = useWeeklySkyImageSource(weekKey)
  const [isFailed, setIsFailed] = useState(false)
  const reveal = useSharedValue(0)
  const sourceUri = source?.uri

  useEffect(() => {
    setIsFailed(false)
    reveal.value = 0
  }, [sourceUri, reveal])

  const remoteStyle = useAnimatedStyle(() => ({ opacity: reveal.value }))

  if (!ASTRO_ART.available) return null

  const staticKey = weeklySkyArtKey(weekKey ?? localWeekKey(currentLocalWeek(new Date()).weekStart))
  const ink = colors.background.base
  const cornerStyle = topOnly
    ? { borderTopLeftRadius: radius, borderTopRightRadius: radius }
    : { borderRadius: radius }
  const target = opacity.cellCover[scheme]

  const handleLoad = (): void => {
    reveal.value = reduceMotion
      ? 1
      : withTiming(1, { duration: duration.expand, easing: easing.gentle })
  }

  return (
    <View
      style={[styles.frame, { height, aspectRatio }, cornerStyle]}
      accessible={false}
      accessibilityElementsHidden
      importantForAccessibility="no-hide-descendants"
    >
      <AstroArt artKey={staticKey} {...frame} />
      {source === null || isFailed ? null : (
        <Animated.View
          style={[styles.remote, { backgroundColor: ink }, remoteStyle]}
          pointerEvents="none"
        >
          <Image
            source={source}
            style={[styles.remoteImage, { opacity: target }]}
            resizeMode="cover"
            fadeDuration={0}
            resizeMethod="resize"
            onLoad={handleLoad}
            onError={() => setIsFailed(true)}
          />
        </Animated.View>
      )}
      {fade === 'canvas' ? (
        <LinearGradient
          colors={[alpha(ink, 0), alpha(ink, 0), ink]}
          locations={[0, 1 - sizes.cellImage.fadeShare[scheme], 1]}
          style={StyleSheet.absoluteFill}
        />
      ) : null}
    </View>
  )
}

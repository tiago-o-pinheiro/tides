import { Image, StatusBar, StyleSheet, View } from 'react-native'
import { LinearGradient } from 'expo-linear-gradient'
import { opacity, sizes } from '@tides/styleguide'
import { useTheme } from '@tides/ui/theme'
import { alpha } from '@tides/utils'
import { ASTRO_ART, ASTRO_ART_BAR_STYLE, type AstroArtKey } from '../../lib/astro-art'
import { styles } from './styles'

export type AstroArtProps = {
  artKey: AstroArtKey
  height?: number
  aspectRatio?: number
  radius?: number
  topOnly?: boolean
  fade?: 'none' | 'canvas'
  ownsStatusBar?: boolean
}

export const AstroArt = ({
  artKey,
  height,
  aspectRatio,
  radius = 0,
  topOnly = false,
  fade = 'none',
  ownsStatusBar = false,
}: AstroArtProps) => {
  const { colors, scheme } = useTheme()
  if (!ASTRO_ART.available) return null

  const source = ASTRO_ART.sources[artKey]
  const ink = colors.background.base
  const cornerStyle = topOnly
    ? { borderTopLeftRadius: radius, borderTopRightRadius: radius }
    : { borderRadius: radius }

  return (
    <View
      style={[
        styles.frame,
        { height, aspectRatio },
        cornerStyle,
        source === null ? { backgroundColor: colors.material.plateTop } : null,
      ]}
      accessible={false}
      accessibilityElementsHidden
      importantForAccessibility="no-hide-descendants"
    >
      {source === null ? null : (
        <Image
          source={source}
          style={[styles.image, { opacity: opacity.cellCover[scheme] }]}
          resizeMode="cover"
          fadeDuration={0}
          resizeMethod="resize"
        />
      )}
      {fade === 'canvas' ? (
        <LinearGradient
          colors={[alpha(ink, 0), alpha(ink, 0), ink]}
          locations={[0, 1 - sizes.cellImage.fadeShare[scheme], 1]}
          style={StyleSheet.absoluteFill}
        />
      ) : null}
      {ownsStatusBar ? <StatusBar barStyle={ASTRO_ART_BAR_STYLE[artKey]} /> : null}
    </View>
  )
}

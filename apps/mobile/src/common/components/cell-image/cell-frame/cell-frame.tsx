import { Image, StyleSheet, View } from 'react-native'
import { LinearGradient } from 'expo-linear-gradient'
import { opacity, sizes } from '@tides/styleguide'
import { useTheme } from '@tides/ui/theme'
import { alpha } from '@tides/utils'
import { COVER_SOURCES, cellKey, type ImageCell } from '../../../lib/image-cell'
import { styles } from './styles'

export type CellFrameProps = {
  cell: ImageCell
  height?: number
  aspectRatio?: number
  radius: number
  topOnly?: boolean
  fadeInto?: string
}

export const CellFrame = ({ cell, height, aspectRatio, radius, topOnly = false, fadeInto }: CellFrameProps) => {
  const { scheme } = useTheme()
  const cornerStyle = topOnly
    ? { borderTopLeftRadius: radius, borderTopRightRadius: radius }
    : { borderRadius: radius }

  return (
    <View style={[styles.frame, { height, aspectRatio }, cornerStyle]}>
      <Image
        source={COVER_SOURCES[cellKey(cell)]}
        style={[styles.image, { opacity: opacity.cellCover[scheme] }]}
        resizeMode="cover"
        fadeDuration={0}
        resizeMethod="resize"
        accessible={false}
        accessibilityElementsHidden
        importantForAccessibility="no-hide-descendants"
      />
      {fadeInto === undefined ? null : (
        <LinearGradient
          colors={[alpha(fadeInto, 0), alpha(fadeInto, 0), fadeInto]}
          locations={[0, 1 - sizes.cellImage.fadeShare[scheme], 1]}
          style={StyleSheet.absoluteFill}
        />
      )}
    </View>
  )
}

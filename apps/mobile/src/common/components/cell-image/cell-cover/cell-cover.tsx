import { Image, StatusBar, StyleSheet, View } from 'react-native'
import MaskedView from '@react-native-masked-view/masked-view'
import { LinearGradient } from 'expo-linear-gradient'
import { opacity, sizes } from '@tides/styleguide'
import { useTheme } from '@tides/ui/theme'
import { alpha } from '@tides/utils'
import { COVER_SOURCES, barStyleOverBand, cellKey, type ImageCell } from '../../../lib/image-cell'

export type CellCoverProps = {
  cell: ImageCell
  height: number
  ownsStatusBar?: boolean
}

export const CellCover = ({ cell, height, ownsStatusBar = false }: CellCoverProps) => {
  const { colors, scheme } = useTheme()
  const ink = colors.background.base
  const share = sizes.cellImage.fadeShare[scheme]
  const { lowerThird, upperThird } = sizes.scrollEdgeMask.rampAlpha

  return (
    <View
      accessible={false}
      accessibilityElementsHidden
      importantForAccessibility="no-hide-descendants"
      style={[styles.root, { height }]}
    >
      <MaskedView
        style={styles.image}
        maskElement={
          <LinearGradient
            colors={[ink, ink, alpha(ink, upperThird), alpha(ink, lowerThird), alpha(ink, 0)]}
            locations={[0, 1 - share, 1 - (2 * share) / 3, 1 - share / 3, 1]}
            style={StyleSheet.absoluteFill}
          />
        }
      >
        <Image
          source={COVER_SOURCES[cellKey(cell)]}
          resizeMode="cover"
          resizeMethod="resize"
          fadeDuration={0}
          style={[styles.image, { opacity: opacity.cellCover[scheme] }]}
        />
      </MaskedView>
      {ownsStatusBar ? <StatusBar barStyle={barStyleOverBand(cell.band)} /> : null}
    </View>
  )
}

const styles = StyleSheet.create({
  root: {
    width: '100%',
    overflow: 'hidden',
  },
  image: {
    width: '100%',
    height: '100%',
  },
})

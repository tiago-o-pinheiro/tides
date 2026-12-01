import { StyleSheet } from 'react-native'
import { LinearGradient } from 'expo-linear-gradient'
import { alpha } from '@tides/utils'

type FooterEdgeFalloffProps = {
  color: string
  height: number
}

export const FooterEdgeFalloff = ({ color, height }: FooterEdgeFalloffProps) => (
  <LinearGradient
    pointerEvents="none"
    colors={[alpha(color, 0), color]}
    style={[styles.band, { height }]}
  />
)

const styles = StyleSheet.create({
  band: {
    position: 'absolute',
    left: 0,
    right: 0,
    top: 0,
  },
})

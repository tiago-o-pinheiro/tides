import { StyleSheet } from 'react-native'
import { LinearGradient } from 'expo-linear-gradient'
import { alpha } from '@tides/utils'

type HeadEdgeFalloffProps = {
  color: string
  height: number
  solidThrough: number
}

export const HeadEdgeFalloff = ({ color, height, solidThrough }: HeadEdgeFalloffProps) => (
  <LinearGradient
    pointerEvents="none"
    colors={[color, color, alpha(color, 0)]}
    locations={[0, solidThrough, 1]}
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

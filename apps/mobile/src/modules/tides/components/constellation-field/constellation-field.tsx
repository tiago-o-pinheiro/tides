import { StyleSheet, View } from 'react-native'
import Svg from 'react-native-svg'
import { spacing } from '@tides/styleguide'
import {
  CONSTELLATION_VIEWBOX,
  type ConstellationKey,
} from '../../lib/constellation-figures'
import { Constellation, type ConstellationOrigin } from './components/constellation'

type ConstellationAnchor = {
  top?: number
  right?: number
  bottom?: number
  left?: number
}

type ConstellationFieldProps = {
  sign: ConstellationKey | null
  size: number
  dotAlpha: number
  lineAlpha: number
  anchor?: ConstellationAnchor
  origin?: ConstellationOrigin
  ink?: string
}

const DEFAULT_ANCHOR: ConstellationAnchor = { top: spacing[3], right: spacing[3] }

export const ConstellationField = ({
  sign,
  size,
  dotAlpha,
  lineAlpha,
  anchor = DEFAULT_ANCHOR,
  origin = 'top-right',
  ink,
}: ConstellationFieldProps) => (
  <View
    pointerEvents="none"
    accessibilityElementsHidden
    importantForAccessibility="no-hide-descendants"
    style={[styles.field, { width: size, height: size, ...anchor }]}
  >
    <Svg width={size} height={size} viewBox={`0 0 ${CONSTELLATION_VIEWBOX} ${CONSTELLATION_VIEWBOX}`}>
      <Constellation sign={sign} dotAlpha={dotAlpha} lineAlpha={lineAlpha} origin={origin} ink={ink} />
    </Svg>
  </View>
)

const styles = StyleSheet.create({
  field: {
    position: 'absolute',
  },
})

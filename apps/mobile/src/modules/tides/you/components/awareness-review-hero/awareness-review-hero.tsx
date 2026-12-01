import { View, useWindowDimensions } from 'react-native'
import { layout, sizes, spacing } from '@tides/styleguide'
import { AlmanacPlate } from '../../../echoes/ledger-plate'
import { TideLineMark } from '../../../components/tide-line-mark'
import { styles } from './styles'

const PLATE_INSET = 2 * layout.screenGutter + 2 * spacing[6]

export const AwarenessReviewHero = () => {
  const { width } = useWindowDimensions()
  const markSize = Math.min(sizes.you.natalWheel, width - PLATE_INSET)

  return (
    <AlmanacPlate>
      <View style={styles.center}>
        <TideLineMark size={markSize} />
      </View>
    </AlmanacPlate>
  )
}

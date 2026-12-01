import { Image } from 'react-native'
import { THUMB_SOURCES, cellKey, type ImageCell } from '../../../lib/image-cell'
import { styles } from './styles'

export type CellThumbProps = {
  cell: ImageCell
}

export const CellThumb = ({ cell }: CellThumbProps) => (
  <Image
    source={THUMB_SOURCES[cellKey(cell)]}
    style={styles.thumb}
    fadeDuration={0}
    resizeMethod="resize"
    accessible={false}
    accessibilityElementsHidden
    importantForAccessibility="no-hide-descendants"
  />
)

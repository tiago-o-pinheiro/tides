import type { ReactNode } from 'react'
import { View } from 'react-native'
import { styles } from './styles'

type ReadingSlotFrameProps = {
  children: ReactNode
}

/**
 * All three answers stand in this frame so they share one gutter and one
 * alignment. The frame takes the height of whatever stands in it: reserving a
 * floor for the longest answer left a void under the shortest.
 */
export const ReadingSlotFrame = ({ children }: ReadingSlotFrameProps) => (
  <View style={styles.frame}>{children}</View>
)

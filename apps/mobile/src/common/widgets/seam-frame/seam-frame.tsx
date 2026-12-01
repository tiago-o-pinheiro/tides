import type { ReactNode } from 'react'
import { View, type StyleProp, type ViewStyle } from 'react-native'
import { stylesFor } from './styles'
import { useTheme } from '@tides/ui/theme'

type SeamFrameProps = {
  children: ReactNode
  style?: StyleProp<ViewStyle>
}

export const SeamFrame = ({ children, style }: SeamFrameProps) => {
  const { scheme } = useTheme()
  const styles = stylesFor(scheme)
  return (
    <View style={style}>
      <View style={styles.hairline} />
      <View style={styles.edgeGap} />
      {children}
      <View style={styles.edgeGap} />
      <View style={styles.hairline} />
    </View>
  )
}

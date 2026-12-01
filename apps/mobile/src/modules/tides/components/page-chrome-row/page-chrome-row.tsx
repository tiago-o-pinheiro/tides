import { type ReactNode } from 'react'
import { View } from 'react-native'
import { useSafeAreaInsets } from 'react-native-safe-area-context'
import { styles } from './styles'

type PageChromeRowProps = {
  children: ReactNode
}

export const PageChromeRow = ({ children }: PageChromeRowProps) => {
  const insets = useSafeAreaInsets()

  return (
    <View style={[styles.floating, { paddingTop: insets.top }]} pointerEvents="box-none">
      <View style={styles.row} pointerEvents="box-none">
        {children}
      </View>
    </View>
  )
}

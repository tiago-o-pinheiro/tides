import { type ReactNode } from 'react'
import { View } from 'react-native'
import { styles } from './styles'

type TitleRowProps = {
  children: ReactNode
  trailing?: ReactNode
}

export const TitleRow = ({ children, trailing }: TitleRowProps) => (
  <View style={styles.row}>
    <View style={styles.lead}>{children}</View>
    {trailing ? <View style={styles.trailing}>{trailing}</View> : null}
  </View>
)

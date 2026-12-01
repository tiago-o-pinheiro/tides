import { type ReactNode } from 'react'
import { View } from 'react-native'
import { useTheme } from '../../theme'
import { stylesFor } from './styles'

export type PlateVariant = 'card' | 'raised'

type PlateProps = {
  children: ReactNode
  variant?: PlateVariant
  inset?: 'default' | 'none'
}

export const Plate = ({ children, variant = 'card', inset = 'default' }: PlateProps) => {
  const { scheme } = useTheme()
  const styles = stylesFor(scheme)
  const surface = variant === 'raised' ? styles.raised : styles.card
  return <View style={inset === 'none' ? [surface, styles.flush] : surface}>{children}</View>
}

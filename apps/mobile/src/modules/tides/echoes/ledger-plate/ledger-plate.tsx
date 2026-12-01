import { type ReactNode } from 'react'
import { View } from 'react-native'
import { stylesFor } from './styles'
import { useTheme } from '@tides/ui/theme'

export type AlmanacPlateVariant = 'resting' | 'raised'

export type AlmanacPlateProps = {
  children: ReactNode
  variant?: AlmanacPlateVariant
}

export const AlmanacPlate = ({ children, variant = 'resting' }: AlmanacPlateProps) => {
  const { scheme } = useTheme()
  const styles = stylesFor(scheme)
  return (
    <View style={variant === 'raised' ? styles.plateRaised : styles.plate}>{children}</View>
  )
}

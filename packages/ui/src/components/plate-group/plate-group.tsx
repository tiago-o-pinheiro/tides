import { Children, isValidElement, type ReactNode } from 'react'
import { View } from 'react-native'
import { useTheme } from '../../theme'
import { Plate } from '../plate'
import { PlateRowFirstContext } from './plate-group.context'
import { stylesFor } from './styles'

type PlateGroupProps = {
  children: ReactNode
  header?: ReactNode
  footer?: ReactNode
}

export const PlateGroup = ({ children, header, footer }: PlateGroupProps) => {
  const { scheme } = useTheme()
  const styles = stylesFor(scheme)
  const rows = Children.toArray(children).filter(isValidElement)

  return (
    <Plate inset="none">
      <View style={styles.clip}>
        {header ? <View style={styles.header}>{header}</View> : null}
        {rows.map((row, index) => (
          <PlateRowFirstContext.Provider key={row.key ?? index} value={index === 0 && !header}>
            {row}
          </PlateRowFirstContext.Provider>
        ))}
        {footer ? <View style={styles.footer}>{footer}</View> : null}
      </View>
    </Plate>
  )
}

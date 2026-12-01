import { StyleSheet } from 'react-native'
import { byScheme } from '../../theme'

export const stylesFor = byScheme(() =>
  StyleSheet.create({
    box: {
      alignItems: 'center',
      justifyContent: 'center',
    },
    root: {
      alignItems: 'center',
      justifyContent: 'center',
    },
    body: {
      position: 'absolute',
      left: 0,
      top: 0,
    },
    lines: {
      position: 'absolute',
      left: 0,
      top: 0,
    },
  }),
)

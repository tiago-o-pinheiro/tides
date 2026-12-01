import { StyleSheet } from 'react-native'
import { radius } from '@tides/styleguide'

export const styles = StyleSheet.create({
  frame: {
    justifyContent: 'center',
  },
  channel: {
    width: '100%',
    borderRadius: radius.full,
  },
  knobLane: {
    position: 'absolute',
    top: 0,
    bottom: 0,
    left: 0,
    alignItems: 'center',
    justifyContent: 'center',
  },
  knobFill: {
    borderRadius: radius.full,
  },
})

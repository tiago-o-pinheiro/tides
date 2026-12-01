import { StyleSheet } from 'react-native'
import { opacity, sizes } from '@tides/styleguide'

export const styles = StyleSheet.create({
  root: {
    alignItems: 'center',
  },
  units: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: sizes.stepper.unitGap,
  },
  clearWrap: {
    paddingTop: sizes.stepper.unitGap,
  },
  clearHidden: {
    opacity: opacity.hidden,
  },
})

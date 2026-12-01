import { StyleSheet } from 'react-native'
import { spacing } from '@tides/styleguide'

export const ORB_HIT_SLOP = { top: spacing[6], bottom: spacing[6], left: spacing[6], right: spacing[6] }

export const styles = StyleSheet.create({
  root: {
    flex: 1,
    position: 'relative',
  },
  column: {
    flex: 1,
    alignItems: 'center',
    paddingTop: spacing[6],
  },
  lowerChrome: { alignItems: 'center' },
  orbSpacer: { height: spacing[5] },
  wordSpacer: { height: spacing[5] },
  beadsSpacer: { height: spacing[6] },
  hintSpacer: { height: spacing[4] },
  idleSpacer: { flex: 1.1 },
  bottomSpacer: { flex: 1 },
  orbHit: {
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'visible',
  },
})

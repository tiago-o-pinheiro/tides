import { StyleSheet } from 'react-native'
import { dialGeometry } from '@tides/styleguide'

export const BEAD_COUNT = dialGeometry.beadCount
export const BEAD_CELL = dialGeometry.beadCell
export const BEAD_TRACK_WIDTH = dialGeometry.trackWidth
export const BEAD_FOOTPRINT = dialGeometry.beadFootprint
export const BEAD_OVERHANG = (BEAD_CELL - BEAD_FOOTPRINT) / 2

export const styles = StyleSheet.create({
  container: {
    width: BEAD_TRACK_WIDTH,
    height: BEAD_CELL,
    marginTop: -BEAD_OVERHANG,
    marginBottom: -BEAD_OVERHANG,
    position: 'relative',
    zIndex: 1,
  },
  beadTap: {
    position: 'absolute',
    top: 0,
    width: BEAD_CELL,
    height: BEAD_CELL,
    alignItems: 'center',
    justifyContent: 'center',
  },
  beadCentre: {
    alignItems: 'center',
    justifyContent: 'center',
  },
})

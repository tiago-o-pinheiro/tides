import { StyleSheet } from 'react-native'
import { layout, sizes, spacing, typography } from '@tides/styleguide'
import { byScheme } from '@tides/ui/theme'

export const detailStylesFor = byScheme((colors) => StyleSheet.create({
  fieldWrap: {
    paddingHorizontal: layout.screenGutter,
  },
  actionBlock: {
    paddingHorizontal: layout.screenGutter,
    marginTop: spacing[6],
    gap: spacing[3],
  },
  ghostBlock: {
    alignItems: 'center',
    marginTop: spacing[3],
  },
  toggleRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'flex-end',
    gap: spacing[4],
    paddingHorizontal: layout.screenGutter,
    marginTop: spacing[6],
  },
  birthRows: {
    marginTop: spacing[6],
  },
  birthTile: {
    width: sizes.explainRow.box,
    height: sizes.explainRow.box,
    borderRadius: sizes.explainRow.radius,
    backgroundColor: colors.surface.chip,
    alignItems: 'center',
    justifyContent: 'center',
  },
  lockMark: {
    width: sizes.openMark.diameter,
    height: sizes.openMark.diameter,
    alignItems: 'center',
    justifyContent: 'center',
  },
  birthRemoveRow: {
    marginTop: spacing[8],
  },
  toggleRowWithProse: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: spacing[4],
    paddingHorizontal: layout.screenGutter,
    marginTop: spacing[6],
  },
  toggleProse: {
    flex: 1,
    minWidth: 0,
    ...typography.bodySmall,
    color: colors.text.secondary,
    fontVariant: ['tabular-nums'],
  },
  centeredBlock: {
    alignItems: 'center',
    paddingHorizontal: layout.screenGutter,
  },
  microCentered: {
    ...typography.label,
    color: colors.text.tertiary,
    textAlign: 'center',
    maxWidth: sizes.text.narrowMeasure,
  },
  microCenteredTop: {
    marginTop: spacing[8],
  },
  microCenteredTight: {
    marginTop: spacing[4],
  },
  proseBlock: {
    ...typography.body,
    color: colors.text.tertiary,
    paddingHorizontal: layout.screenGutter,
    marginTop: spacing[6],
  },
}))

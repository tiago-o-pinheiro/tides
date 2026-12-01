import { StyleSheet } from 'react-native'
import { layout, spacing, typography } from '@tides/styleguide'
import { byScheme } from '@tides/ui/theme'

export const stylesFor = byScheme((colors) => StyleSheet.create({
  card: { marginHorizontal: layout.screenGutter, marginTop: spacing[4] },
  wash: { ...StyleSheet.absoluteFillObject, backgroundColor: colors.material.cardWashPress },
  cardContent: { margin: spacing[5] },
  cardLabelRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  cardLabel: { ...typography.label, color: colors.text.secondary },
  cardWeek: { ...typography.eyebrowDate, color: colors.text.tertiaryOnSurface, marginTop: spacing[4] },
  cardTitle: { ...typography.title3, color: colors.text.primary, marginTop: spacing[2] },
  cardOpening: { ...typography.voiceSmall, color: colors.text.measure, marginTop: spacing[4] },
  lead: {
    ...typography.voice,
    color: colors.text.measure,
    textAlign: 'center',
  },
  link: {
    ...typography.action,
    color: colors.text.secondary,
    marginTop: spacing[5],
    textAlign: 'center',
  },
}))

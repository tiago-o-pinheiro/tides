import { StyleSheet } from 'react-native'
import { layout, radius, sizes, spacing, typography } from '@tides/styleguide'

export const personStyles = StyleSheet.create({
  root: { flex: 1 },
  content: { paddingHorizontal: layout.screenGutter, gap: spacing[12], paddingTop: spacing[8] },
  section: { gap: spacing[3] },
  stack: { gap: spacing[3] },
  chips: { flexDirection: 'row', flexWrap: 'wrap', rowGap: spacing[3], columnGap: spacing[3] },
  kindLabel: { marginBottom: spacing[2] },
  actions: { flexDirection: 'row', flexWrap: 'wrap', columnGap: spacing[6], rowGap: spacing[2], marginTop: spacing[3] },
  threadActions: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', columnGap: sizes.button.rowGap, rowGap: spacing[2], marginTop: spacing[3] },
  pencil: { ...typography.voiceSmall },
  body: { ...typography.reading },
  note: { ...typography.label },
  date: { ...typography.eyebrowDate },
  label: { ...typography.label },
  eyebrow: { ...typography.eyebrow },
  nextLine: { marginTop: spacing[2] },
  tightLine: { marginTop: spacing[1] },
  dotsWell: { padding: spacing[3], borderRadius: radius.md, gap: spacing[3] },
  dotRow: { gap: spacing[2] },
  dots: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing[1] },
  dot: { width: spacing[2], height: spacing[2], borderRadius: radius.full },
})

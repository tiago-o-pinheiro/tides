import { StyleSheet } from 'react-native'
import { layout, spacing } from '@tides/styleguide'

export const styles = StyleSheet.create({
  root: { flex: 1 },
  scrollViewport: { flex: 1, overflow: 'hidden' },
  header: { paddingHorizontal: layout.screenGutter, marginTop: spacing[8], gap: spacing[4] },
  headerUnderArt: { paddingHorizontal: layout.screenGutter, marginTop: spacing[4], gap: spacing[4] },
  door: { marginTop: spacing[6], paddingHorizontal: layout.screenGutter },
  card: { marginTop: spacing[3] },
})

import { StyleSheet } from 'react-native'
import { layout, sizes, spacing, typography } from '@tides/styleguide'
import { byScheme } from '@tides/ui/theme'

export const stylesFor = byScheme((colors) => StyleSheet.create({
  fill: {
    flex: 1,
  },
  blurFallback: {
    backgroundColor: colors.material.settingsFallbackScrim,
  },
  warmTint: {
    backgroundColor: colors.material.overlay,
    opacity: 0.85,
  },
  root: {
    flex: 1,
    alignItems: 'center',
    paddingHorizontal: layout.screenGutter,
  },
  column: {
    flex: 1,
    width: '100%',
    maxWidth: sizes.text.contentMeasure,
    alignItems: 'center',
  },
  anchor: {
    alignItems: 'center',
    alignSelf: 'stretch',
  },
  orbWrap: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  emblem: {
    alignItems: 'center',
    justifyContent: 'center',
    alignSelf: 'center',
  },
  afterBodySlot: {
    alignSelf: 'stretch',
    alignItems: 'center',
    marginTop: spacing[3],
  },
  foot: {
    alignSelf: 'stretch',
    alignItems: 'center',
    marginTop: spacing[4],
  },
  identity: {
    alignItems: 'center',
    alignSelf: 'stretch',
    flexShrink: 1,
  },
  titleBlock: {
    alignSelf: 'stretch',
    alignItems: 'center',
  },
  title: {
    ...typography.title3,
    color: colors.text.primary,
    textAlign: 'center',
    maxWidth: sizes.text.contentMeasure,
  },
  reading: {
    flex: 1,
    alignSelf: 'stretch',
    width: '100%',
  },
  readingShrink: {
    flexGrow: 1,
    flexShrink: 1,
    flexBasis: 'auto',
    alignSelf: 'stretch',
    width: '100%',
  },
  readingScroll: {
    flex: 1,
    alignSelf: 'stretch',
  },
  readingScrollShrink: {
    flexShrink: 1,
    flexBasis: 'auto',
    alignSelf: 'stretch',
    width: '100%',
  },
  readingContent: {
    flexGrow: 1,
    alignItems: 'center',
    justifyContent: 'flex-start',
    paddingBottom: spacing[4],
  },
  body: {
    ...typography.voice,
    color: colors.text.secondary,
    textAlign: 'center',
    maxWidth: sizes.text.contentMeasure,
  },
  inkBody: {
    ...typography.reading,
    color: colors.text.primary,
    textAlign: 'center',
    maxWidth: sizes.text.contentMeasure,
  },
  essayBody: {
    ...typography.reading,
    color: colors.text.secondary,
    textAlign: 'left',
    alignSelf: 'stretch',
    maxWidth: sizes.text.contentMeasure,
  },
  bodyGhost: {
    opacity: 0,
  },
  bodyLine: {
    position: 'absolute',
    left: 0,
    right: 0,
  },
  closePressable: {
    alignSelf: 'center',
    alignItems: 'center',
  },
}))

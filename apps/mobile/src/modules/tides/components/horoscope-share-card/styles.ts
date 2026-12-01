import { StyleSheet } from 'react-native'
import { darkColors as colors, FONT_FAMILIES, shareCard } from '@tides/styleguide'
import { alpha } from '@tides/utils'

export const styles = StyleSheet.create({
  offscreenHost: {
    position: 'absolute',
    left: -10000,
    top: 0,
    overflow: 'hidden',
  },
  plate: {
    width: shareCard.size.width,
    height: shareCard.size.height,
    backgroundColor: colors.background.base,
  },
  art: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    height: shareCard.withArt.artHeight,
  },
  artImage: {
    width: shareCard.size.width,
    height: shareCard.withArt.artHeight,
    opacity: shareCard.withArt.artOpacity,
  },
  horizon: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    height: shareCard.size.height * shareCard.horizon.heightRatio,
    opacity: shareCard.horizon.alpha,
  },
  band: {
    position: 'absolute',
    top: shareCard.band.top,
    left: 0,
    width: shareCard.size.width,
    height: shareCard.band.bottom - shareCard.band.top,
    paddingHorizontal: shareCard.spine,
    flexDirection: 'column',
    overflow: 'hidden',
  },
  bandWithArt: {
    position: 'absolute',
    top: shareCard.withArt.band.top,
    left: 0,
    width: shareCard.size.width,
    height: shareCard.withArt.band.bottom - shareCard.withArt.band.top,
    paddingHorizontal: shareCard.spine,
    flexDirection: 'column',
    overflow: 'hidden',
  },
  eyebrowRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  eyebrow: {
    flexShrink: 1,
    fontFamily: FONT_FAMILIES.secondaryMedium,
    fontSize: shareCard.type.eyebrow.size,
    lineHeight: shareCard.type.eyebrow.leading,
    letterSpacing: shareCard.type.eyebrow.tracking,
    color: alpha(colors.text.primary, shareCard.ink.eyebrow),
    textTransform: 'uppercase',
    fontVariant: ['tabular-nums'],
  },
  eyebrowRule: {
    flex: 1,
    height: shareCard.rule.height,
    marginLeft: shareCard.gap.eyebrowToRule,
    backgroundColor: colors.material.hairlineCream,
  },
  well: {
    flex: 1,
    justifyContent: 'center',
    marginTop: shareCard.gap.eyebrowToTitle,
    marginBottom: shareCard.gap.minSilence,
  },
  wellWithArt: {
    flex: 1,
    justifyContent: 'center',
    marginTop: shareCard.withArt.eyebrowToTitle,
    marginBottom: shareCard.withArt.minSilence,
  },
  wellContent: {
    transform: [{ translateY: -shareCard.gap.opticalRise }],
  },
  title: {
    fontFamily: FONT_FAMILIES.primaryMedium,
    color: alpha(colors.text.primary, shareCard.ink.title),
  },
  body: {
    fontFamily: FONT_FAMILIES.primaryItalicLight,
    color: alpha(colors.text.primary, shareCard.ink.body),
    marginTop: shareCard.gap.titleToBody,
  },
  footerRule: {
    alignSelf: 'stretch',
    height: shareCard.rule.height,
    backgroundColor: colors.material.hairlineCream,
  },
  footerNoteDisclaimer: {
    fontFamily: FONT_FAMILIES.primaryItalicLight,
    fontSize: shareCard.type.footerNote.size,
    lineHeight: shareCard.type.footerNote.leading,
    color: alpha(colors.text.primary, shareCard.ink.footerNote),
    marginTop: shareCard.gap.ruleToFooterNote,
  },
  footRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    height: shareCard.type.wordmark.glyph,
    marginTop: shareCard.gap.footerNoteToFoot,
  },
  footLeft: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  wordmark: {
    fontFamily: FONT_FAMILIES.primary,
    fontSize: shareCard.type.wordmark.size,
    lineHeight: shareCard.type.wordmark.glyph,
    letterSpacing: shareCard.type.wordmark.size * shareCard.type.wordmark.trackingRatio,
    color: alpha(colors.text.primary, shareCard.ink.wordmark),
    marginLeft: shareCard.type.wordmark.gap,
  },
  url: {
    fontFamily: FONT_FAMILIES.secondary,
    fontSize: shareCard.type.url.size,
    lineHeight: shareCard.type.wordmark.glyph,
    letterSpacing: shareCard.type.url.tracking,
    color: alpha(colors.text.primary, shareCard.ink.url),
  },
})

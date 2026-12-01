import { forwardRef, useEffect, useImperativeHandle, useRef, useState, type ComponentRef } from 'react'
import { Image, PixelRatio, StyleSheet, Text, View } from 'react-native'
import { LinearGradient } from 'expo-linear-gradient'
import { captureRef } from 'react-native-view-shot'
import { darkColors as colors, shareCard } from '@tides/styleguide'
import { MoonCrescentGlyph } from '@tides/ui'
import { ThemeProvider } from '@tides/ui/theme'
import { alpha } from '@tides/utils'
import { ASTRO_ART, type AstroArtKey } from '../../../../common/lib/astro-art'
import { useTranslate } from '../../../language'
import { resolveCaptureHostGeometry } from './capture-geometry'
import { DeepField } from './deep-field'
import { useShrinkStep } from './hooks/use-shrink-step'
import { styles } from './styles'

export type HoroscopeShareCanvasHandle = { capture: () => Promise<string> }

export type HoroscopeShareCanvasProps = {
  weekRange: string
  title: string
  firstParagraph: string
  artKey: AstroArtKey | null
  onSettleChange: (settled: boolean) => void
}

export const HoroscopeShareCanvas = forwardRef<HoroscopeShareCanvasHandle, HoroscopeShareCanvasProps>(
  (
    {
      weekRange,
      title,
      firstParagraph,
      artKey,
      onSettleChange,
    },
    ref,
  ) => {
    const t = useTranslate()
    const hostRef = useRef<ComponentRef<typeof View>>(null)
    const [isArtLoaded, setIsArtLoaded] = useState(false)
    const [hasArtFailed, setHasArtFailed] = useState(false)

    const artSource = artKey === null || !ASTRO_ART.available ? null : ASTRO_ART.sources[artKey]
    const hasArt = artSource !== null && !hasArtFailed
    const bodyLimits = hasArt ? shareCard.withArt.body : shareCard.type.body

    const titleStep = useShrinkStep({
      content: title,
      steps: shareCard.type.title.steps,
      leadingRatio: shareCard.type.title.leadingRatio,
      targetLines: shareCard.type.title.targetLines,
      hardMaxLines: shareCard.type.title.maxLines,
    })
    const bodyStep = useShrinkStep({
      content: firstParagraph,
      steps: shareCard.type.body.steps,
      leadingRatio: shareCard.type.body.leadingRatio,
      targetLines: bodyLimits.targetLines,
      hardMaxLines: bodyLimits.maxLines,
    })

    const settled =
      titleStep.numberOfLines !== undefined &&
      bodyStep.numberOfLines !== undefined &&
      (!hasArt || isArtLoaded)

    useEffect(() => {
      onSettleChange(settled)
    }, [settled, onSettleChange])

    useImperativeHandle(
      ref,
      () => ({
        capture: async () => {
          const uri = await captureRef(hostRef, {
            format: 'png',
            quality: 1,
            result: 'tmpfile',
          })
          if (__DEV__) {
            Image.getSize(
              uri,
              (width, height) => {
                if (width !== shareCard.size.width || height !== shareCard.size.height) {
                  console.warn('[tides] horoscope-share-card: captured size mismatch', {
                    width,
                    height,
                  })
                }
              },
              () => {},
            )
          }
          return uri
        },
      }),
      [],
    )

    const hostGeometry = resolveCaptureHostGeometry(PixelRatio.get())
    return (
      <ThemeProvider scheme="dark">
        <View
          ref={hostRef}
          collapsable={false}
          pointerEvents="none"
          accessibilityElementsHidden
          importantForAccessibility="no-hide-descendants"
          style={[styles.offscreenHost, { width: hostGeometry.width, height: hostGeometry.height }]}
        >
          <View
            style={[
              styles.plate,
              { transform: [{ scale: hostGeometry.scale }], transformOrigin: 'top left' },
            ]}
          >
            {hasArt ? (
              <View style={styles.art}>
                <Image
                  source={artSource}
                  style={styles.artImage}
                  resizeMode="cover"
                  fadeDuration={0}
                  onLoad={() => setIsArtLoaded(true)}
                  onError={() => setHasArtFailed(true)}
                />
                <LinearGradient
                  colors={[
                    alpha(colors.background.base, 0),
                    alpha(colors.background.base, 0),
                    colors.background.base,
                  ]}
                  locations={[0, 1 - shareCard.withArt.artFadeShare, 1]}
                  style={StyleSheet.absoluteFill}
                />
              </View>
            ) : (
              <>
                <LinearGradient
                  colors={[colors.atmosphere.night.a, colors.atmosphere.night.b]}
                  style={StyleSheet.absoluteFill}
                />
                <DeepField />
                <LinearGradient
                  colors={[colors.atmosphere.eveningFade, colors.atmosphere.evening.a]}
                  style={styles.horizon}
                />
              </>
            )}
            <View style={hasArt ? styles.bandWithArt : styles.band}>
              <View style={styles.eyebrowRow}>
                <Text style={styles.eyebrow} numberOfLines={1} ellipsizeMode="tail">
                  {weekRange}
                </Text>
                <View style={styles.eyebrowRule} />
              </View>
              <View style={hasArt ? styles.wellWithArt : styles.well}>
                <View style={styles.wellContent}>
                  <Text
                    style={[
                      styles.title,
                      { fontSize: titleStep.fontSize, lineHeight: titleStep.lineHeight },
                    ]}
                    numberOfLines={titleStep.numberOfLines}
                    ellipsizeMode="tail"
                    onTextLayout={titleStep.handleTextLayout}
                  >
                    {title}
                  </Text>
                  <Text
                    style={[
                      styles.body,
                      { fontSize: bodyStep.fontSize, lineHeight: bodyStep.lineHeight },
                    ]}
                    numberOfLines={bodyStep.numberOfLines}
                    ellipsizeMode="tail"
                    onTextLayout={bodyStep.handleTextLayout}
                  >
                    {firstParagraph}
                  </Text>
                </View>
              </View>
              <View style={styles.footerRule} />
              <Text style={styles.footerNoteDisclaimer} numberOfLines={1} ellipsizeMode="tail">
                {t('notice.horoscope.card.disclaimer')}
              </Text>
              <View style={styles.footRow}>
                <View style={styles.footLeft}>
                  <MoonCrescentGlyph
                    size={shareCard.type.wordmark.glyph}
                    maskId="share-crescent-mask"
                    ringColor={colors.material.hairlineCreamStrong}
                  />
                  <Text style={styles.wordmark}>tides</Text>
                </View>
                <Text style={styles.url}>tidesjournal.app</Text>
              </View>
            </View>
          </View>
        </View>
      </ThemeProvider>
    )
  },
)

HoroscopeShareCanvas.displayName = 'HoroscopeShareCanvas'

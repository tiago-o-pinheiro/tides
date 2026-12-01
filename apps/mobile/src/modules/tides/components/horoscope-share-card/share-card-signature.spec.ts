import { createRequire } from 'node:module'
import { describe, expect, it, vi } from 'vitest'
import { createElement } from 'react'
import TestRenderer, { act } from 'react-test-renderer'
import { shareCard } from '@tides/styleguide'
import { createFontMetrics } from '../../lib/ttf-font-metrics'
import { HoroscopeShareCanvas } from './horoscope-share-canvas'
import { styles } from './styles'

vi.mock('@react-native-masked-view/masked-view', () => ({
  default: ({ children }: { children?: unknown }) => children ?? null,
}))

vi.mock('expo-haptics', () => ({
  impactAsync: () => Promise.resolve(),
  ImpactFeedbackStyle: { Light: 'Light' },
}))

vi.mock('../../../language', async () => (await import('./share-canvas-mocks')).translateMock())
vi.mock('react-native', async () => (await import('./share-canvas-mocks')).reactNativeMock())
vi.mock(
  'react-native-svg',
  async () => (await import('./share-canvas-mocks')).reactNativeSvgMock(),
)
vi.mock(
  'expo-linear-gradient',
  async () => (await import('./share-canvas-mocks')).linearGradientMock(),
)
vi.mock('react-native-view-shot', async () => (await import('./share-canvas-mocks')).viewShotMock())
vi.mock(
  'react-native-reanimated',
  async () => (await import('./share-canvas-mocks')).reanimatedMock(),
)
vi.mock(
  '../constellation-field',
  async () => (await import('./share-canvas-mocks')).constellationFieldMock(),
)

const require_ = createRequire(import.meta.url)
const wordmarkMetrics = createFontMetrics(
  require_.resolve('@expo-google-fonts/cormorant-garamond/CormorantGaramond_400Regular.ttf'),
)
const urlMetrics = createFontMetrics(
  require_.resolve('@expo-google-fonts/dm-sans/DMSans_400Regular.ttf'),
)

const BAND = shareCard.type.wordmark.glyph
const CRESCENT_VIEWBOX = 40
const CRESCENT_RING_RADIUS = 14
const OPTICAL_TOLERANCE_PX = 2

const hostName = (node: TestRenderer.ReactTestInstance): string =>
  typeof node.type === 'string' ? node.type : ''

const renderCanvas = (): TestRenderer.ReactTestRenderer => {
  let renderer: TestRenderer.ReactTestRenderer
  act(() => {
    renderer = TestRenderer.create(
      createElement(HoroscopeShareCanvas, {
        weekRange: 'Aug 4 – 10',
        title: 'The week softens',
        firstParagraph: 'A quiet current moves under the surface of things.',
        artKey: null,
        onSettleChange: () => {},
      }),
    )
  })
  return renderer!
}

const crescentGlyphOf = (renderer: TestRenderer.ReactTestRenderer): TestRenderer.ReactTestInstance =>
  renderer.root.find((node) => hostName(node) === 'Svg' && node.props.width === BAND)

describe('[share card signature] revision 2 §R2.1 — the lockup is a fixed band, not a baseline', () => {
  it('Given the footer row and the lockup, should centre their children in a band rather than align them on a baseline', () => {
    expect(styles.footRow.alignItems).toBe('center')
    expect(styles.footLeft.alignItems).toBe('center')
  })

  it('Given Yoga cannot resolve a text baseline for an Svg — it falls through to <Defs> at top 0 — neither row should use baseline alignment', () => {
    expect(styles.footRow.alignItems).not.toBe('baseline')
    expect(styles.footLeft.alignItems).not.toBe('baseline')
  })

  it('Given the lockup, should sit in a band whose height is exactly the glyph', () => {
    expect(styles.footRow.height).toBe(shareCard.type.wordmark.glyph)
  })

  it('Given both texts in the band, should each occupy the whole band so their boxes match the glyph’s', () => {
    expect(styles.wordmark.lineHeight).toBe(shareCard.type.wordmark.glyph)
    expect(styles.url.lineHeight).toBe(shareCard.type.wordmark.glyph)
  })

  it('Given the shipped faces, neither text’s natural line can exceed the band, so neither can clip', () => {
    expect(wordmarkMetrics.naturalLineHeight(shareCard.type.wordmark.size)).toBeLessThanOrEqual(BAND)
    expect(urlMetrics.naturalLineHeight(shareCard.type.url.size)).toBeLessThanOrEqual(BAND)
  })

  it('Given the moon glyph, should carry no vertical transform correcting for a baseline that never happens', () => {
    expect(crescentGlyphOf(renderCanvas()).props.style).toBeUndefined()
  })

  it('Given the moon glyph, its ring should be concentric with its own box, so the box centre is the ring centre', () => {
    const rings = crescentGlyphOf(renderCanvas()).findAll(
      (node) => hostName(node) === 'Circle' && Number(node.props.r) === CRESCENT_RING_RADIUS,
    )
    const outsideTheMask = rings.filter((ring) => ring.props.fill !== 'black')

    expect(outsideTheMask.length).toBeGreaterThan(0)
    for (const ring of outsideTheMask) {
      expect(Number(ring.props.cx)).toBe(CRESCENT_VIEWBOX / 2)
      expect(Number(ring.props.cy)).toBe(CRESCENT_VIEWBOX / 2)
    }
  })

  it('Given the wordmark’s ink and the ring’s centre, should differ by less than the eye can read on a 1080px card', () => {
    const inkCentre = wordmarkMetrics.inkCentreFromBandTop('tides', shareCard.type.wordmark.size, BAND)

    expect(Math.abs(inkCentre - BAND / 2)).toBeLessThanOrEqual(OPTICAL_TOLERANCE_PX)
  })

  it('Given the construction that shipped — an Svg pinned by its zero-height first child, then nudged down by the ring’s bottom inset — the same measurement should fail', () => {
    const inkCentre = wordmarkMetrics.inkCentreFromBandTop('tides', shareCard.type.wordmark.size, BAND)
    const shippedRingCentre =
      BAND / 2 +
      BAND * ((CRESCENT_VIEWBOX - (CRESCENT_VIEWBOX / 2 + CRESCENT_RING_RADIUS)) / CRESCENT_VIEWBOX)

    expect(Math.abs(shippedRingCentre - inkCentre)).toBeGreaterThan(OPTICAL_TOLERANCE_PX)
  })

  it('Given the wordmark and the domain sit on the same optical line, their ink centres should differ by less than the type they are set in', () => {
    const wordmarkCentre = wordmarkMetrics.inkCentreFromBandTop(
      'tides',
      shareCard.type.wordmark.size,
      BAND,
    )
    const urlCentre = urlMetrics.inkCentreFromBandTop(
      'tidesjournal.app',
      shareCard.type.url.size,
      BAND,
    )

    expect(Math.abs(wordmarkCentre - urlCentre)).toBeLessThan(shareCard.type.url.size / 4)
  })

  it('Given the colophon signature, its tracking should scale with the mark rather than sit as a literal', () => {
    expect(styles.wordmark.letterSpacing).toBe(
      shareCard.type.wordmark.size * shareCard.type.wordmark.trackingRatio,
    )
  })
})

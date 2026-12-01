import { describe, expect, it, vi } from 'vitest'
import { createElement } from 'react'
import TestRenderer, { act } from 'react-test-renderer'
import { palettes, shareCard } from '@tides/styleguide'
import { ThemeProvider } from '@tides/ui/theme'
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
vi.mock('../../../../common/lib/astro-art', () => ({
  ASTRO_ART: { available: true, sources: { 'cielo-semana-2': 7, 'cielo-semana-3': null } },
}))

const hostName = (node: TestRenderer.ReactTestInstance): string =>
  typeof node.type === 'string' ? node.type : ''

const renderCanvas = (
  artKey: 'cielo-semana-2' | 'cielo-semana-3' | null = 'cielo-semana-2',
  onSettleChange: (settled: boolean) => void = () => {},
): TestRenderer.ReactTestRenderer => {
  let renderer: TestRenderer.ReactTestRenderer
  act(() => {
    renderer = TestRenderer.create(
      createElement(HoroscopeShareCanvas, {
        weekRange: 'Aug 4 – 10',
        title: 'The week softens',
        firstParagraph: 'A quiet current moves under the surface of things.',
        artKey,
        onSettleChange,
      }),
    )
  })
  return renderer!
}

const artOf = (renderer: TestRenderer.ReactTestRenderer): TestRenderer.ReactTestInstance[] =>
  renderer.root.findAll((node) => hostName(node) === 'Image')

describe('[HoroscopeShareCanvas element art] S6 T-10', () => {
  it('Given an art key, should draw that picture cover-cropped to the art height at full opacity', () => {
    const [art] = artOf(renderCanvas('cielo-semana-2'))

    expect(art?.props.source).toBe(7)
    expect(art?.props.resizeMode).toBe('cover')
    expect(art?.props.style).toBe(styles.artImage)
    expect(styles.artImage.height).toBe(shareCard.withArt.artHeight)
    expect(styles.artImage.opacity).toBe(shareCard.withArt.artOpacity)
  })

  it('Given an art key with no source, should fall back to the deep field and draw no picture', () => {
    expect(artOf(renderCanvas('cielo-semana-3'))).toHaveLength(0)
  })

  it('Given the picture has not loaded, should not settle so the capture cannot fire on a blank slot', () => {
    const settles: boolean[] = []
    renderCanvas('cielo-semana-2', (settled) => settles.push(settled))

    expect(settles.every((settled) => !settled)).toBe(true)
  })

  it('Given the picture fails to load, should fall back to the deep field', () => {
    const renderer = renderCanvas('cielo-semana-2')
    const [art] = artOf(renderer)
    act(() => {
      art?.props.onError()
    })

    expect(artOf(renderer)).toHaveLength(0)
    expect(
      renderer.root.findAll(
        (node) => hostName(node) === 'Circle' && node.props.fill === 'url(#share-star)',
      ),
    ).toHaveLength(shareCard.deepField.stars.length)
  })

  it('Given an art key, should leave the moon, the constellations and the deep field out of the composition', () => {
    const renderer = renderCanvas('cielo-semana-2')

    expect(
      renderer.root.findAll(
        (node) =>
          hostName(node) === 'Circle' &&
          (node.props.fill === 'url(#share-moon-lit-falloff)' ||
            node.props.fill === 'url(#share-star)'),
      ),
    ).toHaveLength(0)
    expect(renderer.root.findAll((node) => hostName(node) === 'ConstellationField')).toHaveLength(0)
  })

  it('Given no art key, should fall back to the deep field and draw no art', () => {
    const renderer = renderCanvas(null)

    expect(artOf(renderer)).toHaveLength(0)
    expect(
      renderer.root.findAll(
        (node) => hostName(node) === 'Circle' && node.props.fill === 'url(#share-star)',
      ),
    ).toHaveLength(shareCard.deepField.stars.length)
  })

  it('Given the card renders, should set the title in Cormorant medium rather than italic', () => {
    expect(styles.title.fontFamily).toBe('CormorantGaramond-Medium')
  })

  it('Given the card renders, should carry the band below the art top so the reading sits on the lower half', () => {
    expect(shareCard.withArt.band.top).toBeLessThan(shareCard.withArt.band.bottom)
    expect(shareCard.withArt.band.bottom).toBeLessThanOrEqual(shareCard.size.height)
  })
})

const textsOf = (renderer: TestRenderer.ReactTestRenderer): TestRenderer.ReactTestInstance[] =>
  renderer.root.findAll((node) => hostName(node) === 'Text')

describe('[HoroscopeShareCanvas colophon] revision 2 §R2.3 / §R2.5', () => {
  it('Given the canvas renders, the astrology disclaimer should be the single footer note line, unwrapped', () => {
    const disclaimer = textsOf(renderCanvas()).find(
      (node) => node.props.style === styles.footerNoteDisclaimer,
    )

    expect(disclaimer?.props.children).toBe('notice.horoscope.card.disclaimer')
    expect(disclaimer?.props.numberOfLines).toBe(1)
  })

  it('Given Tiago took the AI-origin marker off the card, no text on it should carry that line', () => {
    const rendered = textsOf(renderCanvas()).map((node) => node.props.children)

    expect(rendered).not.toContain('notice.horoscope.card.ai-marker')
  })

  it('Given the reading and its imprint, a rule should divide them, above the disclaimer and below the well', () => {
    const bandChildren = renderCanvas()
      .root.find((node) => hostName(node) === 'View' && node.props.style === styles.bandWithArt)
      .children.filter((child): child is TestRenderer.ReactTestInstance => typeof child !== 'string')
      .map((child) => child.props.style)

    expect(bandChildren.indexOf(styles.footerRule)).toBeGreaterThan(
      bandChildren.indexOf(styles.wellWithArt),
    )
    expect(bandChildren.indexOf(styles.footerNoteDisclaimer)).toBeGreaterThan(
      bandChildren.indexOf(styles.footerRule),
    )
    expect(bandChildren.indexOf(styles.footRow)).toBeGreaterThan(
      bandChildren.indexOf(styles.footerNoteDisclaimer),
    )
  })
})

describe('[HoroscopeShareCanvas] Dark by design', () => {
  it('Given the app is in Light, should still paint its themed children in Dark ink', () => {
    let renderer: TestRenderer.ReactTestRenderer
    act(() => {
      renderer = TestRenderer.create(
        createElement(ThemeProvider, {
          scheme: 'light',
          children: createElement(HoroscopeShareCanvas, {
            weekRange: 'Aug 4 – 10',
            title: 'The week softens',
            firstParagraph: 'A quiet current moves under the surface of things.',
            artKey: null,
            onSettleChange: () => {},
          }),
        }),
      )
    })
    const crescentFill = renderer!.root.find(
      (node) => hostName(node) === 'Circle' && node.props.mask === 'url(#share-crescent-mask)',
    )
    expect(crescentFill.props.fill).toBe(palettes.dark.sage.ink)
    expect(crescentFill.props.fill).not.toBe(palettes.light.sage.ink)
  })
})

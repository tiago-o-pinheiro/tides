import { beforeEach, describe, expect, it, vi } from 'vitest'
import { createElement, type ReactNode } from 'react'
import TestRenderer, { act } from 'react-test-renderer'
import { type Models } from '@tides/models'
import { sizes, spacing, typography } from '@tides/styleguide'

const baseUser = {
  id: 'user-1',
  name: 'Marta',
  astrologyEnabled: true,
  birthDate: '1989-07-03',
  birthTime: '04:15',
  birthPlace: 'Braga, Portugal',
  birthPlaceLat: 41.55,
  birthPlaceLng: -8.42,
} as unknown as Models.User

const mocks = vi.hoisted(() => ({
  coverFlip: -1,
  carried: true,
  hasArt: true,
  useNatalContent: vi.fn<(user: Models.User | null) => void>(),
  user: null as Models.User | null,
  outerRuler: false,
  natalState: 'ready' as 'ready' | 'unreadable' | 'no-birth-data',
  onBack: vi.fn(),
  width: 393,
  insetTop: 0,
  reduceMotion: false,
}))

vi.mock('react-native', () => {
  const primitive = (name: string) => (props: Record<string, unknown>) =>
    createElement(name, props, (props as { children?: ReactNode }).children)
  return {
    View: primitive('View'),
    Text: primitive('Text'),
    ScrollView: primitive('ScrollView'),
    StyleSheet: { create: (styles: unknown) => styles },
    useWindowDimensions: () => ({ width: mocks.width, height: 852, scale: 3, fontScale: 1 }),
    Platform: { OS: 'ios', select: (spec: Record<string, unknown>) => spec.ios },
  }
})

vi.mock('react-native-reanimated', () => ({
  useSharedValue: (value: number) => ({ value }),
  Easing: {
    bezier: () => (progress: number) => progress,
    out: (fn: unknown) => fn,
    inOut: (fn: unknown) => fn,
    linear: (progress: number) => progress,
    cubic: (progress: number) => progress,
  },
}))

vi.mock('react-native-safe-area-context', () => ({
  useSafeAreaInsets: () => ({ top: mocks.insetTop, bottom: 0, left: 0, right: 0 }),
}))

vi.mock('../../../../common/components', () => ({
  AtmosphereBackground: (props: { children?: unknown }) => props.children ?? null,
}))

vi.mock('../../../../common/hooks/use-reduce-motion', () => ({
  useReduceMotion: () => mocks.reduceMotion,
}))

vi.mock('../../../language', () => ({ useTranslate: () => (id: string) => id }))

vi.mock('@tides/ui/hooks/use-platform-feature', () => ({
  usePlatformFeature: () => mocks.carried,
}))

vi.mock('@tides/ui', () => ({
  IconButton: (props: Record<string, unknown>) => createElement('IconButton', props),
  ScrollEdgeMask: (props: { children?: ReactNode }) => createElement('ScrollEdgeMask', props, props.children),
  Plate: (props: { children?: ReactNode }) => createElement('Plate', props, props.children),
  SectionHeader: (props: Record<string, unknown>) => createElement('SectionHeader', props),
}))
vi.mock('../hooks/use-cover-scroll', () => ({
  useCoverScroll: (flipAt: number) => {
    mocks.coverFlip = flipAt
    return { scrollY: { value: 0 }, handleScroll: () => {}, isOverCover: true }
  },
}))
vi.mock('../components/natal-chapter', () => ({
  NatalChapter: (props: Record<string, unknown>) => createElement('NatalChapter', props),
}))
vi.mock('../components/natal-sign-chips', () => ({
  NatalSignChips: (props: Record<string, unknown>) => createElement('NatalSignChips', props),
}))
vi.mock('../../../../common/components/astro-art', () => ({
  AstroArt: (props: Record<string, unknown>) => createElement('AstroArt', props),
}))
vi.mock('../../../../common/lib/astro-art', () => ({
  ASTRO_ART: {
    get available() {
      return mocks.hasArt
    },
  },
}))
vi.mock('../components/natal-wheel', () => ({
  NatalWheel: (props: Record<string, unknown>) => createElement('NatalWheel', props),
  readNatalWheel: () => ({ ascendant: 255.75, midheaven: 169.3, bodies: [] }),
}))

vi.mock('../lib/build-birth-moment', () => ({
  buildBirthMoment: (user: Models.User | null) =>
    user?.birthDate ? 'The sky of 3 July 1989, at 04:15, in Braga.' : null,
}))

vi.mock('../hooks/use-natal-content', () => ({
  useNatalContent: (user: Models.User | null) => {
    mocks.useNatalContent(user)
    if (user === null || mocks.natalState === 'no-birth-data') {
      return { state: 'no-birth-data' }
    }
    return {
      state: 'content',
      chart: { chartIntegrity: 'ok' },
      content:
        mocks.natalState === 'unreadable'
          ? { kind: 'unreadable', line: 'The sky does not read.' }
          : {
              kind: 'ready',
              scene: 'A quiet sky.',
              oneliners: ['One.'],
              movements: [
                { factor: 'sun', signGlyph: 'cancer', rubric: 'the sun in Cancer', body: 'The sun body.' },
                { factor: 'moon', signGlyph: 'pisces', rubric: 'the moon in Pisces', body: 'The moon body.' },
                { factor: 'asc', signGlyph: 'leo', rubric: 'the ascendant in Leo', body: 'The asc body.' },
              ],
              planetGroups: [
                {
                  kind: 'personal',
                  title: 'the personal planets',
                  insights: [
                    {
                      planet: 'mercury',
                      planetGlyph: 'mercury',
                      signGlyph: 'leo',
                      rubric: 'Mercury in Leo',
                      body: 'Mercury body.',
                    },
                  ],
                },
              ],
              chartRuler: mocks.outerRuler
                ? {
                    title: 'the chart ruler',
                    planetGlyph: 'uranus',
                    signGlyph: null,
                    rubric: 'Aquarius rising · Uranus',
                    body: 'The ruler body.',
                  }
                : {
                title: 'the chart ruler',
                planetGlyph: 'moon',
                signGlyph: 'pisces',
                rubric: 'Cancer rising · Moon in Pisces',
                body: 'The ruler body.',
              },
            },
    }
  },
}))

vi.mock('../../../../core/services/auth', () => ({
  useAuth: () => ({ user: mocks.user }),
}))

import { NatalSkyView } from './NatalSky.view'

const flatten = (style: unknown): Record<string, unknown> => {
  if (Array.isArray(style)) {
    return style.reduce<Record<string, unknown>>(
      (merged, entry) => ({ ...merged, ...flatten(entry) }),
      {},
    )
  }
  if (style === null || typeof style !== 'object') return {}
  return style as Record<string, unknown>
}

const render = () => {
  let tree: TestRenderer.ReactTestRenderer | null = null
  act(() => {
    tree = TestRenderer.create(createElement(NatalSkyView, { onBack: mocks.onBack }))
  })
  if (!tree) throw new Error('NatalSkyView did not render')
  return tree as TestRenderer.ReactTestRenderer
}

const textsOf = (tree: TestRenderer.ReactTestRenderer): string[] =>
  tree.root
    .findAllByType('Text' as never)
    .map((node) => node.props.children)
    .filter((child): child is string => typeof child === 'string')

describe('[NatalSkyView]', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    mocks.user = baseUser
    mocks.carried = true
    mocks.hasArt = true
    mocks.natalState = 'ready'
    mocks.outerRuler = false
    mocks.width = 393
    mocks.insetTop = 0
    mocks.reduceMotion = false
  })

  it('Given the platform does not carry astrology and the layer is on, should compute no chart', () => {
    mocks.carried = false

    render()

    expect(mocks.useNatalContent).toHaveBeenCalledWith(null)
    expect(mocks.useNatalContent).not.toHaveBeenCalledWith(baseUser)
  })

  it('Given a surface reached through a door, should offer a way back and nothing else in the chrome', () => {
    const chrome = render().root.findAllByType('IconButton' as never)

    expect(chrome).toHaveLength(1)
    expect(chrome[0]?.props.glyph).toBe('back')
  })

  it('Given the natal art, should float the chrome over it without taking a row', () => {
    const chrome = render()
      .root.findAllByType('View' as never)
      .find((node) => flatten(node.props.style).position === 'absolute')

    expect(chrome).toBeDefined()
    expect(flatten(chrome?.props.style).top).toBe(0)
    expect(chrome?.props.pointerEvents).toBe('box-none')
  })

  it('Given no art, should float the disc too and pad the content by the row so the first line stays put', () => {
    mocks.insetTop = 59
    mocks.hasArt = false

    const tree = render()
    const views = tree.root.findAllByType('View' as never)

    expect(views.some((node) => flatten(node.props.style).position === 'absolute')).toBe(true)
    expect(views.map((node) => flatten(node.props.style).paddingTop)).toContain(59 + sizes.composer.topBar + spacing[8])
    expect(tree.root.findAllByType('AstroArt' as never)).toHaveLength(0)
    expect(tree.root.findByType('IconButton' as never).props).toMatchObject({ floating: true, onImage: false })
  })

  it('Given the natal art, should paint nothing solid and flip the disc one disc height before the cover edge reaches it', () => {
    mocks.insetTop = 59

    const tree = render()

    expect(tree.root.findAllByType('StatusScrim' as never)).toHaveLength(0)
    expect(tree.root.findByType('ScrollEdgeMask' as never).props).toMatchObject({
      fadeStart: 55,
      fadeEnd: 107,
      everyScheme: true,
      restUntil: sizes.astro.skyHeader - (59 + sizes.scrollEdgeMask.statusBarBand),
    })
    expect(mocks.coverFlip).toBe(sizes.astro.skyHeader - (59 + sizes.touchTarget.min) - sizes.touchTarget.min)
  })

  it('Given the back arrow, should hand the surface back rather than close anything else', () => {
    render().root.findByType('IconButton' as never).props.onPress()

    expect(mocks.onBack).toHaveBeenCalledTimes(1)
  })

  it('Given the reader’s own birth moment, should whisper it under the title', () => {
    expect(textsOf(render()).slice(0, 3)).toEqual([
      'tu.natal.eyebrow',
      'you.natal.row',
      'The sky of 3 July 1989, at 04:15, in Braga.',
    ])
  })

  it('Given a measured thing, should seat the wheel and its sentence on the chart plate', () => {
    const tree = render()
    const wheel = tree.root.findByType('NatalWheel' as never)

    expect(wheel.props.variant).toBe('full')
    expect(wheel.props.size).toBe(sizes.you.natalWheel)
    expect(textsOf(tree)).toContain('you.natal.sky.caption')
  })

  it('Given a device narrower than the drawing, should shrink the wheel rather than let the plate clip it', () => {
    mocks.width = 320

    expect(render().root.findByType('NatalWheel' as never).props.size).toBe(
      320 - 2 * spacing[6] - 2 * spacing[6],
    )
  })

  it('Given the birth chart, should open on the wheel plate, then order the sections and seat every block on a plate', () => {
    const tree = render()
    const headers = tree.root.findAllByType('SectionHeader' as never)

    expect(headers.map((header) => header.props.title)).toEqual([
      'you.natal.section.big3',
      'the personal planets',
      'the chart ruler',
    ])
    const hasPlate = (node: TestRenderer.ReactTestInstance): boolean =>
      node.parent !== null && (String(node.parent.type) === 'Plate' || hasPlate(node.parent))
    for (const type of ['NatalWheel', 'NatalSignChips']) {
      expect(hasPlate(tree.root.findByType(type as never))).toBe(true)
    }
    const looseTexts = tree.root
      .findAllByType('Text' as never)
      .filter((node) => !hasPlate(node))
      .map((node) => node.props.children)
    expect(looseTexts).toEqual([
      'tu.natal.eyebrow',
      'you.natal.row',
      'The sky of 3 July 1989, at 04:15, in Braga.',
      'you.natal.sky.closing',
    ])
  })

  it('Given the birth chart, should give each planet and the ruler a chapter eyebrowed by the planet with the sign glyph', () => {
    const chapters = render().root.findAllByType('NatalChapter' as never)

    expect(chapters.map((chapter) => chapter.props.eyebrow)).toEqual([
      'you.natal.chapter.sun.eyebrow',
      'you.natal.chapter.moon.eyebrow',
      'you.natal.chapter.rising.eyebrow',
      'astro.planet.mercury',
      'astro.planet.moon',
    ])
    expect(chapters.map((chapter) => chapter.props.signGlyph)).toEqual([
      'cancer',
      'pisces',
      'leo',
      'leo',
      'pisces',
    ])
  })

  it('Given an Aquarius-rising chart with an outer ruler, should seat its chapter on the ascendant sign glyph and keep the rubric as title', () => {
    mocks.outerRuler = true

    const ruler = render().root.findAllByType('NatalChapter' as never).at(-1)

    expect(ruler?.props.signGlyph).toBe('leo')
    expect(ruler?.props.eyebrow).toBe('astro.planet.uranus')
    expect(ruler?.props.title).toBe('Aquarius rising · Uranus')
  })

  it('Given the birth chart, should show the natal header art fading to the canvas, three chips and the chapters Sun, Moon and Ascendant with sign glyphs', () => {
    const tree = render()
    const art = tree.root.findByType('AstroArt' as never)
    const chapters = tree.root.findAllByType('NatalChapter' as never)

    expect(art.props).toMatchObject({
      artKey: 'natal',
      height: sizes.astro.skyHeader,
      fade: 'canvas',
    })
    expect(tree.root.findAllByType('NatalSignChips' as never)).toHaveLength(1)
    expect(chapters.slice(0, 3).map((chapter) => chapter.props.title)).toEqual([
      'astro.sign.cancer',
      'astro.sign.pisces',
      'astro.sign.leo',
    ])
  })

  it('Given the natal art, should let it own the status bar and put the back button on the image', () => {
    const tree = render()

    expect(tree.root.findByType('AstroArt' as never).props.ownsStatusBar).toBe(true)
    expect(tree.root.findByType('IconButton' as never).props.onImage).toBe(true)
  })

  it('Given no art on the device, should keep the back button plain', () => {
    mocks.hasArt = false

    expect(render().root.findByType('IconButton' as never).props.onImage).toBe(false)
  })

  it('Given the birth line, should set it in tabular figures', () => {
    const line = render()
      .root.findAllByType('Text' as never)
      .find((node) => node.props.children === 'The sky of 3 July 1989, at 04:15, in Braga.')

    expect(flatten(line?.props.style).fontVariant).toEqual(['tabular-nums'])
  })

  it('Given the layer is off, should compute no chart', () => {
    mocks.user = { ...baseUser, astrologyEnabled: false }

    render()

    expect(mocks.useNatalContent).toHaveBeenCalledWith(null)
  })

  it('Given a chart that does not read, should say so and draw no wheel it cannot fill', () => {
    mocks.natalState = 'unreadable'

    const tree = render()

    expect(tree.root.findAllByType('NatalWheel' as never)).toHaveLength(0)
    expect(textsOf(tree)).toContain('The sky does not read.')
    expect(tree.root.findAllByType('NatalChapter' as never)).toHaveLength(0)
    expect(tree.root.findAllByType('NatalSignChips' as never)).toHaveLength(0)
    expect(textsOf(tree)).not.toContain('you.natal.sky.caption')
  })

  it('Given no birth data at all, should carry the same line the Cielo tab carried', () => {
    mocks.natalState = 'no-birth-data'

    const tree = render()

    expect(textsOf(tree)).toContain('tu.natal.unreadable')
    expect(tree.root.findAllByType('NatalChapter' as never)).toHaveLength(0)
    expect(tree.root.findAllByType('NatalWheel' as never)).toHaveLength(0)
  })

  it('Given a screen reader, should name the drawing once', () => {
    expect(render().root.findByType('NatalWheel' as never).props.accessibilityLabel).toBe(
      'you.natal.sky.wheel.a11y',
    )
  })

  it('Given the page closes, should end on the closing line in the sub register', () => {
    const tree = render()
    const closing = tree.root
      .findAllByType('Text' as never)
      .find((node) => node.props.children === 'you.natal.sky.closing')

    expect(flatten(closing?.props.style).fontFamily).toBe(typography.body.fontFamily)
    expect(flatten(closing?.props.style).marginTop).toBe(spacing[13])
    expect(textsOf(tree).at(-1)).toBe('you.natal.sky.closing')
  })

  it('Given a page whose reading can run long, should let this one surface scroll', () => {
    expect(render().root.findAllByType('ScrollView' as never)).toHaveLength(1)
  })

  it('Given every interval opens a movement or binds a sentence, should carry no adjacency interval', () => {
    const intervals = render()
      .root.findAll(() => true)
      .map((node) => flatten((node.props as { style?: unknown }).style))
      .flatMap((style) => [style.marginTop, style.marginBottom])
      .filter((value): value is number => typeof value === 'number')

    for (const interval of intervals) {
      expect([spacing[2], spacing[4], spacing[8], spacing[13]]).toContain(interval)
    }
  })
})

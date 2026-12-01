import { beforeEach, describe, expect, it, vi } from 'vitest'
import { createElement } from 'react'
import TestRenderer, { act } from 'react-test-renderer'
import { type Models } from '@tides/models'
import { palettes, sizes } from '@tides/styleguide'
import type { KeptWordsOnDay } from '../../../../core/services/cache'
import { type DayReadingState } from './lib/day-reading-state'

const mocks = vi.hoisted(() => ({
  waitStage: 1 as 0 | 1 | 2 | 3,
  reserve: null as Record<string, unknown> | null,
  clearance: [] as Array<number | null>,
  reading: { kind: 'waiting' } as DayReadingState,
  kept: null as KeptWordsOnDay | null,
  keptAskedFor: [] as string[],
  fontScale: 1,
  extras: null as Models.DayExtras | null,
  extrasAskedFor: vi.fn(),
  remove: vi.fn(),
  restore: vi.fn(),
  keep: vi.fn(),
  decline: vi.fn(),
}))

vi.mock('react-native', () => {
  const primitive =
    (name: string) => (props: Record<string, unknown>) =>
      createElement(name, props, (props as { children?: unknown }).children as never)
  return {
    View: primitive('View'),
    Text: primitive('Text'),
    ScrollView: primitive('ScrollView'),
    StyleSheet: { create: <T,>(styles: T) => styles },
    useWindowDimensions: () => ({ fontScale: mocks.fontScale, width: 390 }),
  }
})
vi.mock('react-native-reanimated', async () => {
  const { useRef } = await import('react')
  return {
    Easing: { bezier: () => (progress: number) => progress },
    useSharedValue: (value: unknown) => useRef({ value }).current,
    useAnimatedScrollHandler: (handler: (event: unknown) => void) => (event: { nativeEvent: unknown }) => handler(event.nativeEvent),
    runOnJS: (callback: unknown) => callback,
    default: {
      ScrollView: (props: Record<string, unknown>) =>
        createElement('ScrollView', props, (props as { children?: unknown }).children as never),
      Text: (props: Record<string, unknown>) =>
        createElement('Text', props, (props as { children?: unknown }).children as never),
    },
  }
})
vi.mock('../../you/hooks/use-animated-cover-scroll', async () => {
  const { useState } = await import('react')
  return {
    useAnimatedCoverScroll: (flipAt: number) => {
      const [offset, setOffset] = useState(0)
      return {
        scrollY: { value: offset },
        scrollHandler: (event: { nativeEvent: { contentOffset: { y: number } } }) => setOffset(event.nativeEvent.contentOffset.y),
        isOverCover: offset < flipAt,
      }
    },
  }
})
vi.mock('./title-reserve', () => ({
  TitleReserve: (props: Record<string, unknown>) => {
    mocks.reserve = props
    return null
  },
}))
vi.mock('./hooks/use-title-arrival', () => ({ useTitleArrival: () => ({}) }))
vi.mock('../../hooks/use-reading-wait-stage', () => ({ useReadingWaitStage: (id: string | null) => (id === null ? 0 : mocks.waitStage) }))
vi.mock('../../../../common/hooks/use-reduce-motion', () => ({ useReduceMotion: () => false }))
vi.mock('react-native-safe-area-context', () => ({ useSafeAreaInsets: () => ({ top: 56, bottom: 34 }) }))
vi.mock('@tides/ui', () => ({
  Button: (props: Record<string, unknown>) => createElement('Button', props),
  ChromeGlyph: (props: Record<string, unknown>) => createElement('ChromeGlyph', props),
  FooterApron: (props: Record<string, unknown>) => createElement('FooterApron', props),
  FooterEdgeFalloff: (props: Record<string, unknown>) => createElement('FooterEdgeFalloff', props),
  Plate: (props: Record<string, unknown>) =>
    createElement('Plate', props, (props as { children?: unknown }).children as never),
  QuietAction: (props: Record<string, unknown>) => createElement('QuietAction', props),
  SectionHeader: (props: Record<string, unknown>) => createElement('SectionHeader', props),
  ScrollEdgeMask: (props: Record<string, unknown>) =>
    createElement('ScrollEdgeMask', props, (props as { children?: unknown }).children as never),
}))
vi.mock('@tides/ui/theme', async () => {
  const { palettes } = await vi.importActual<typeof import('@tides/styleguide')>('@tides/styleguide')
  return {
    useTheme: () => ({ colors: palettes.dark, scheme: 'dark' }),
    byScheme: <T,>(build: (colors: unknown) => T) => () => build(palettes.dark),
  }
})
vi.mock('../../../../common/hooks/use-capped-line-height', () => ({
  useCappedLineHeight: (lineHeight: number) => lineHeight,
}))
vi.mock('../../../../common/components', () => ({
  useHazeClearance: (value: number | null) => {
    mocks.clearance.push(value)
  },
}))
vi.mock('../../../language', () => ({
  useTranslate: () => (key: string, vars?: Record<string, string>) =>
    vars ? `${key}(${Object.values(vars).join('|')})` : key,
}))
vi.mock('../support-offer', () => ({
  SupportOffer: (props: Record<string, unknown>) => createElement('SupportOffer', props),
}))
vi.mock('../../../../common/components/cell-image', () => ({
  CellCover: (props: Record<string, unknown>) => createElement('CellCover', props),
}))
vi.mock('./day-page-chrome', () => ({
  DayPageChrome: (props: Record<string, unknown>) => createElement('DayPageChrome', props),
}))
vi.mock('./day-words', () => ({
  DayWords: (props: Record<string, unknown>) => createElement('DayWords', props),
}))
vi.mock('./reading-slip', () => ({
  ReadingSlip: (props: Record<string, unknown>) => createElement('ReadingSlip', props),
}))
vi.mock('./hooks/use-day-reading', () => ({ useDayReading: () => ({ reading: mocks.reading, settled: true }) }))
vi.mock('./hooks/use-day-extras', () => ({ useDayExtras: (args: unknown) => { mocks.extrasAskedFor(args); return { extras: mocks.extras } } }))
vi.mock('./hooks/use-label-correction', () => ({ useLabelCorrection: () => ({ remove: mocks.remove, restore: mocks.restore }) }))
vi.mock('./hooks/use-thread-choice', () => ({ useThreadChoice: () => ({ keep: mocks.keep, decline: mocks.decline }) }))
vi.mock('./day-labels', () => ({ DayLabels: (props: { labels: unknown[] }) => props.labels.length > 0 ? createElement('DayLabels', props) : null }))
vi.mock('./thread-card', () => ({ ThreadCard: (props: Record<string, unknown>) => createElement('ThreadCard', props) }))
vi.mock('./reply-block', () => ({ ReplyBlock: (props: Record<string, unknown>) => createElement('ReplyBlock', props) }))

vi.mock('./hooks/use-kept-words', () => ({
  useKeptWords: (capturedAt: string) => {
    mocks.keptAskedFor.push(capturedAt)
    return mocks.kept
  },
}))
vi.mock('./kept-words-plate', () => ({
  KeptWordsPlate: (props: Record<string, unknown>) => createElement('KeptWordsPlate', props),
}))

import { DayPage } from './day-page'

const ENTRY = {
  id: 'e1',
  descriptor: 'inquieto',
  moodSlot: 3,
  intensity: 4,
  reflection: 'Otra vez la reunión de los jueves.',
  capturedAt: new Date(2026, 9, 15, 21, 40).toISOString(),
  placeLabel: 'Gràcia, Barcelona',
} as Models.MoodEntry

type DayPageProps = Parameters<typeof DayPage>[0]

const render = (props: Partial<DayPageProps> = {}) => {
  let renderer!: TestRenderer.ReactTestRenderer
  act(() => {
    renderer = TestRenderer.create(
      createElement(DayPage, {
        entry: ENTRY,
        origin: 'composer',
        backLabel: 'Diario',
        safetyConcern: false,
        onClose: () => {},
        ...props,
      }),
    )
  })
  return renderer.root
}

const texts = (root: TestRenderer.ReactTestInstance): string[] =>
  root.findAllByType('Text' as never).map((node) => String(node.props.children))

const nodeName = (node: TestRenderer.ReactTestInstance): string =>
  typeof node.type === 'string' ? node.type : ''

const order = (root: TestRenderer.ReactTestInstance): string[] =>
  root
    .findByType('ScrollView' as never)
    .findAll((node) => !['', 'View', 'ScrollView', 'CellCover'].includes(nodeName(node)), { deep: true })
    .map((node) => (nodeName(node) === 'Text' ? `Text:${String(node.props.children)}` : nodeName(node)))

const footerRootOf = (root: TestRenderer.ReactTestInstance) =>
  root.find((node) => nodeName(node) === 'View' && typeof node.props.onLayout === 'function')

const READING: DayReadingState = {
  kind: 'reading',
  reading: { title: 'La reunión que no termina', paragraphs: ['Hablas de la reunión.'], question: null },
}

const SUPPORT_READING: DayReadingState = { kind: 'support' }

const EXTRAS: Models.DayExtras = {
  labels: [{ labelId: 'l1', kind: 'person', key: 'marta', display: 'Marta', span: 'Marta habla.' }],
  thread: { label: 'Pedir ayuda con las actas.', state: 'open', threadId: null },
  replies: [{ id: 'r1', turn: 1, text: 'Necesito ayuda.', answer: 'Necesitas ayuda.', answerSource: 'ai', support: false, createdAt: ENTRY.capturedAt }],
  canReply: true,
  support: false,
}

beforeEach(() => {
  mocks.fontScale = 1
  mocks.extras = null
  mocks.extrasAskedFor.mockClear()
  mocks.remove.mockReset().mockResolvedValue(true)
  mocks.restore.mockReset().mockResolvedValue(true)
  mocks.keep.mockReset().mockResolvedValue(true)
  mocks.decline.mockReset().mockResolvedValue(true)
})

describe('[DayPage] extras assembly', () => {
  beforeEach(() => {
    mocks.reading = READING
    mocks.extras = EXTRAS
    mocks.kept = null
  })

  it.each([[1, true], [2, true], [0.85, true], [1, false], [2, false]])('Given font scale %s with a cover %s, should mask from just under the clock to 48 pt below it in every scheme', (fontScale, withCover) => {
    mocks.fontScale = fontScale
    mocks.reading = withCover ? READING : { kind: 'support' }
    const root = render({ origin: 'reopened' })
    expect(root.findByType('ScrollEdgeMask' as never).props).toMatchObject({ fadeStart: 52, fadeEnd: 104, everyScheme: true })
  })

  it('Given the full day, should keep date, title, the text group with its labels, the reading, the reply and the thread in order', () => {
    const root = render({ origin: 'reopened' })
    expect(order(root)).toEqual([
      expect.stringMatching(/^Text:/), 'Text:La reunión que no termina',
      'SectionHeader', 'Plate', expect.stringMatching(/^Text:/), 'DayLabels', 'DayWords',
      'SectionHeader', 'ReadingSlip', 'SectionHeader', 'ReplyBlock', 'ThreadCard',
    ])
    expect(root.findAllByType('SectionHeader' as never).map((header) => header.props.title)).toEqual([
      'day.text.title', 'day.reading.title', 'day.reply.title',
    ])
    expect(mocks.extrasAskedFor).toHaveBeenCalledWith({ entryId: ENTRY.id, readingArrived: true })
  })

  it('Given the reading still waiting, should tell the extras hook that it has not arrived', () => {
    mocks.reading = { kind: 'waiting' }
    const root = render()
    expect(mocks.extrasAskedFor).toHaveBeenCalledWith({ entryId: ENTRY.id, readingArrived: false })
    expect(root.findAllByType('ReplyBlock' as never)).toHaveLength(0)
  })

  it.each([0, 1, 2])('Given %s replies, should pass the count and route each invitation to its turn', (turns) => {
    mocks.extras = { ...EXTRAS, replies: Array.from({ length: turns }, (_, index) => ({ ...EXTRAS.replies[0]!, id: `r${index}`, turn: index + 1 })) }
    const onReply = vi.fn()
    const root = render({ onReply })
    const slip = root.findByType('ReadingSlip' as never)
    expect(slip.props).toMatchObject({ turns, canReply: true, support: false })
    act(() => slip.props.onReply())
    expect(onReply).toHaveBeenCalledWith(1)
    if (turns > 0) {
      const reply = root.findByType('ReplyBlock' as never)
      expect(reply.props.onReply).toBe(onReply)
      act(() => reply.props.onReply(2))
      expect(onReply).toHaveBeenCalledWith(2)
    }
  })

  it('Given no reply or label navigation callback, should pass neither affordance to the widgets', () => {
    const root = render()
    expect(root.findByType('ReadingSlip' as never).props.onReply).toBeUndefined()
    expect(root.findByType('ReplyBlock' as never).props.onReply).toBeUndefined()
    expect(root.findByType('DayLabels' as never).props.onSeeDays).toBeUndefined()
  })

  it('Given label navigation, should pass the stored label id', () => {
    const onSeeLabel = vi.fn()
    const labels = render({ onSeeLabel }).findByType('DayLabels' as never)
    act(() => labels.props.onSeeDays(EXTRAS.labels[0]))
    expect(onSeeLabel).toHaveBeenCalledWith('l1')
  })

  it('Given corrections, should preserve the mutation booleans so a failed remove can dismiss its notice', async () => {
    mocks.remove.mockResolvedValue(false)
    const labels = render().findByType('DayLabels' as never)
    expect(labels.props.onRemove).toBe(mocks.remove)
    expect(labels.props.onRestore).toBe(mocks.restore)
    await expect(labels.props.onRemove('l1')).resolves.toBe(false)
    await expect(labels.props.onRestore('l1')).resolves.toBe(true)
  })

  it('Given a thread choice, should call the existing keep or decline mutation', () => {
    const card = render().findByType('ThreadCard' as never)
    expect(card.props.thread).toBe(EXTRAS.thread)
    act(() => card.props.onKeep())
    act(() => card.props.onDecline())
    expect(mocks.keep).toHaveBeenCalledOnce()
    expect(mocks.decline).toHaveBeenCalledOnce()
  })

  it.each(['declined', 'resumed', 'future-state'])('Given a %s thread, should leave no thread section or spacing wrapper', (state) => {
    mocks.extras = { ...EXTRAS, thread: { ...EXTRAS.thread!, state } }
    expect(render().findAllByType('ThreadCard' as never)).toHaveLength(0)
  })

  it('Given no labels, replies or thread, should leave no empty section', () => {
    mocks.extras = { ...EXTRAS, labels: [], replies: [], thread: null }
    const root = render({ origin: 'reopened' })
    expect(order(root)).toEqual([
      expect.stringMatching(/^Text:/), 'Text:La reunión que no termina',
      'SectionHeader', 'Plate', expect.stringMatching(/^Text:/), 'DayWords', 'SectionHeader', 'ReadingSlip',
    ])
    const scroll = root.findByType('ScrollView' as never)
    expect(scroll.findAll((node) => nodeName(node) === 'View' && Array.isArray(node.props.children) && node.props.children.every((child: unknown) => child === null))).toHaveLength(0)
  })

  it.each(['off', 'none', 'support', 'waiting', 'offline'] as const)('Given the %s reading state, should omit extras even when cached', (kind) => {
    mocks.reading = { kind }
    const root = render()
    for (const name of ['ReplyBlock', 'DayLabels', 'ThreadCard']) expect(root.findAllByType(name as never)).toHaveLength(0)
  })

  it('Given a mood-only day, should omit reply, label and thread sections', () => {
    const root = render({ entry: { ...ENTRY, reflection: '  ' } })
    for (const name of ['ReplyBlock', 'DayLabels', 'ThreadCard']) expect(root.findAllByType(name as never)).toHaveLength(0)
    expect(root.findByType('ReadingSlip' as never).props.canReply).toBe(false)
  })

  it.each(['extras', 'reply', 'entry', 'concern'] as const)('Given support from %s, should use the D.12 slip and offer and omit all extras', (source) => {
    if (source === 'extras') mocks.extras = { ...EXTRAS, support: true }
    if (source === 'reply') mocks.extras = { ...EXTRAS, replies: [{ ...EXTRAS.replies[0]!, support: true }] }
    const onOpenSupport = vi.fn()
    const root = render({ onOpenSupport, safetyConcern: source === 'concern', entry: { ...ENTRY, safetyFlag: source === 'entry' } })
    expect(root.findByType('ReadingSlip' as never).props).toMatchObject({ state: { kind: 'support' }, canReply: false, support: true })
    expect(root.findByType('SupportOffer' as never).props).toMatchObject({ align: 'start', onPress: onOpenSupport })
    expect(texts(root)).not.toContain('La reunión que no termina')
    for (const name of ['ReplyBlock', 'DayLabels', 'ThreadCard']) expect(root.findAllByType(name as never)).toHaveLength(0)
  })
})

const flatten = (style: unknown): Record<string, unknown> =>
  (Array.isArray(style) ? style : [style]).reduce<Record<string, unknown>>(
    (merged, layer) => ({ ...merged, ...((layer ?? {}) as Record<string, unknown>) }),
    {},
  )

describe('[DayPage] type ceilings', () => {
  beforeEach(() => {
    mocks.reading = READING
    mocks.kept = null
  })

  it('Given the date eyebrow, should hold it at the eyebrow ceiling', () => {
    const eyebrow = render().findAllByType('Text' as never)[0]!

    expect(eyebrow.props.maxFontSizeMultiplier).toBe(sizes.fontScaleCeiling.eyebrow)
  })

  it('Given the reading title inside the scrolling page, should let it grow to the title ceiling', () => {
    const title = render().findAllByType('Text' as never).find((node) => node.props.accessibilityRole === 'header')

    expect(title?.props.maxFontSizeMultiplier).toBe(sizes.fontScaleCeiling.title)
  })
})

describe('[DayPage]', () => {
  beforeEach(() => {
    mocks.reading = { kind: 'waiting' }
    mocks.clearance = []
    mocks.kept = null
    mocks.keptAskedFor = []
  })

  it('Given the page right after Guardar, should read date, the saved line, the text group, then the slip', () => {
    const root = render()
    expect(order(root)).toEqual([
      expect.stringMatching(/^Text:/),
      'Text:day.saved',
      'SectionHeader',
      'Plate',
      expect.stringMatching(/^Text:/),
      'DayWords',
      'SectionHeader',
      'ReadingSlip',
    ])
  })

  it('Given the reading arrives, should take its title as the page title above her words', () => {
    mocks.reading = READING
    const root = render()
    expect(texts(root)).toContain('La reunión que no termina')
    expect(order(root).indexOf('Text:La reunión que no termina')).toBeLessThan(order(root).indexOf('DayWords'))
  })

  it.each(['composer', 'reopened'] as const)('Given words from %s, should clamp at four lines with the one read-more on the plate', (origin) => {
    expect(render({ origin }).findByType('DayWords' as never).props).toMatchObject({
      wholeUpTo: sizes.dayPage.wordsLines.clamp,
      clampTo: sizes.dayPage.wordsLines.clamp,
      readMoreLabel: 'day.text.more',
      surface: 'plate',
    })
  })

  it('Given a day reopened, should not repeat the saved line', () => {
    expect(texts(render({ origin: 'reopened' }))).not.toContain('day.saved')
  })

  it('Given a mood, should read it as one phrase for a screen reader, in the mood ink and with the intensity', () => {
    const root = render({ origin: 'reopened' })
    const felt = root.find((node) => String(node.props.accessibilityLabel ?? '').startsWith('day.glance.felt: '))
    const word = felt.findByType('Text' as never)

    expect(felt.props.accessible).toBe(true)
    expect(felt.props.accessibilityLabel).toContain('entry.capsule.mood')
    expect(Object.values(palettes.dark.journey.moodInk)).toContain(flatten(word.props.style).color)
  })

  it('Given labels and words, should seat a divider between them inside the plate', () => {
    mocks.reading = READING
    mocks.extras = EXTRAS
    const plate = render({ origin: 'reopened' }).findByType('Plate' as never)

    expect(plate.findAll((node) => flatten(node.props.style).height === 1)).not.toHaveLength(0)
  })

  it('Given the chrome, should name where back goes when reopened and close from the composer', () => {
    mocks.reading = SUPPORT_READING
    const reopened = render({ origin: 'reopened', backLabel: 'Hoy' }).findByType('DayPageChrome' as never)
    const composer = render({ origin: 'composer' }).findByType('DayPageChrome' as never)

    expect(reopened.props).toMatchObject({ fromComposer: false, backLabel: 'Hoy' })
    expect(composer.props).toMatchObject({ fromComposer: true })
  })

  describe('cover', () => {
    beforeEach(() => {
      mocks.reading = READING
      mocks.extras = null
    })

    it('Given a reopened day with a cell, should start the content with a bleeding 2/3 cover under a floating control that sits on the image', () => {
      const root = render({ origin: 'reopened' })
      const cover = root.findByType('ScrollView' as never).findByType('CellCover' as never)
      const chrome = root.findByType('DayPageChrome' as never)

      expect(cover.props).toMatchObject({ height: 260, ownsStatusBar: true })
      expect(cover.props.cell).toEqual({ band: 'noche', word: 'inquieto' })
      expect(chrome.props).toMatchObject({ onImage: true })
      expect(nodeName(chrome.parent!)).not.toBe('ScrollView')
    })

    const scrollTo = (root: TestRenderer.ReactTestInstance, y: number) =>
      act(() => {
        root.findByType('ScrollView' as never).props.onScroll({ nativeEvent: { contentOffset: { y } } })
      })

    it('Given a cover, should keep the mask lifted while the cover is under the status bar', () => {
      const root = render({ origin: 'reopened' })

      expect(root.findByType('ScrollEdgeMask' as never).props).toMatchObject({ restUntil: 260 - (56 + 48) })
    })

    it('Given a cover scrolled past the rest offset, should hand the status bar back to the theme', () => {
      const root = render({ origin: 'reopened' })
      const coverOf = () => root.findByType('CellCover' as never)

      expect(coverOf().props.ownsStatusBar).toBe(true)
      scrollTo(root, 115)
      expect(coverOf().props.ownsStatusBar).toBe(true)
      scrollTo(root, 116)
      expect(coverOf().props.ownsStatusBar).toBe(false)
      scrollTo(root, 20)
      expect(coverOf().props.ownsStatusBar).toBe(true)
    })

    it('Given a cover scrolled one disc height before its lower edge reaches the control, should flip the control from the image to the floating fill', () => {
      const root = render({ origin: 'reopened' })
      const chromeOf = () => root.findByType('DayPageChrome' as never)

      scrollTo(root, 115)
      expect(chromeOf().props.onImage).toBe(true)
      scrollTo(root, 116)
      expect(chromeOf().props.onImage).toBe(false)
      scrollTo(root, 20)
      expect(chromeOf().props.onImage).toBe(true)
    })

    it('Given a surface that is not active, should not own the status bar even at rest', () => {
      const root = render({ origin: 'reopened', surfaceActive: false })

      expect(root.findByType('CellCover' as never).props.ownsStatusBar).toBe(false)
    })

    it('Given no cover, should keep the scroll mask rest offset at zero', () => {
      mocks.reading = { kind: 'support' }
      const root = render({ origin: 'reopened' })

      expect(root.findByType('ScrollEdgeMask' as never).props.restUntil).toBe(0)
    })

    it('Given the composer with a cell, should close with the disc over the image', () => {
      const chrome = render({ origin: 'composer' }).findByType('DayPageChrome' as never)

      expect(chrome.props).toMatchObject({ fromComposer: true, onImage: true })
    })

    it('Given a cell and no close handler, should hold no control and start the content at the cover', () => {
      const root = render({ onClose: undefined })

      expect(root.findAllByType('DayPageChrome' as never)).toHaveLength(0)
      expect(root.findAllByType('CellCover' as never)).toHaveLength(1)
      expect(root.findByType('ScrollView' as never).props.contentContainerStyle[1]).toMatchObject({ paddingTop: 0 })
    })

    it('Given a cover, should paint nothing solid behind the control or the status bar', () => {
      const root = render({ origin: 'reopened' })

      expect(root.findAllByType('StatusScrim' as never)).toHaveLength(0)
    })

    it.each([
      ['a cover with a close handler', { origin: 'reopened' as const }, READING, 56 + 44 + 16],
      ['a support page with a close handler', { origin: 'reopened' as const }, SUPPORT_READING, 56 + 44 + 16],
      ['a support page without a close handler', { onClose: undefined }, SUPPORT_READING, 56 + 16],
    ])('Given %s, should seat the first line below the floating control', (_label, props, reading, paddingTop) => {
      mocks.reading = reading
      const root = render(props)
      const hasCover = root.findAllByType('CellCover' as never).length > 0
      const content = root.findByType('ScrollView' as never).props.contentContainerStyle[1]

      expect(content.paddingTop).toBe(hasCover ? 0 : paddingTop)
      expect(root.findByType('ScrollView' as never).props.style).toMatchObject({ flex: 1 })
    })

    it('Given a support day or an unreadable instant, should hold no cover and a floating pill off the image', () => {
      mocks.reading = SUPPORT_READING
      const support = render({ origin: 'reopened' })
      expect(support.findAllByType('CellCover' as never)).toHaveLength(0)
      expect(support.findByType('DayPageChrome' as never).props).toMatchObject({ backLabel: 'Diario', onImage: false })

      mocks.reading = READING
      const unreadable = render({ entry: { ...ENTRY, capturedAt: 'not a date' } })
      expect(unreadable.findAllByType('CellCover' as never)).toHaveLength(0)
    })

    it('Given the day closes, should unmount its cover', () => {
      let renderer!: TestRenderer.ReactTestRenderer
      act(() => {
        renderer = TestRenderer.create(
          createElement(DayPage, { entry: ENTRY, origin: 'reopened', backLabel: 'Diario', safetyConcern: false, onClose: () => {} }),
        )
      })
      expect(renderer.root.findAllByType('CellCover' as never)).toHaveLength(1)
      act(() => renderer.unmount())
      expect(() => renderer.root).toThrow()
    })
  })

  it('Given a place on the entry, should render neither a capsule nor the place', () => {
    const root = render({ origin: 'reopened' })

    expect(root.findAllByType('ContextCapsule' as never)).toHaveLength(0)
    expect(texts(root).join('|')).not.toContain('Gràcia')
  })

  it('Given a mood-only day saved today, should offer to add a few words in place of the text', () => {
    const onAddWords = vi.fn()
    const root = render({ entry: { ...ENTRY, reflection: '  ' }, onAddWords })
    expect(root.findAllByType('DayWords' as never)).toHaveLength(0)
    const add = root.findByType('Button' as never)
    expect(add.props).toMatchObject({ label: 'day.add-words', size: 'compact', variant: 'secondary' })
    act(() => {
      ;(add.props.onPress as () => void)()
    })
    expect(onAddWords).toHaveBeenCalledTimes(1)
  })

  it('Given a mood-only day that cannot be added to, should hold no action at all', () => {
    expect(render({ entry: { ...ENTRY, reflection: '' } }).findAllByType('QuietAction' as never)).toHaveLength(0)
  })

  it('Given AI reflections off, should hold no title and no slip, only the one line', () => {
    mocks.reading = { kind: 'off' }
    const root = render()
    expect(root.findAllByType('ReadingSlip' as never)).toHaveLength(0)
    expect(texts(root)).toContain('day.reading.off')
  })

  it('Given a safety concern, should carry the support copy in the slip and the offer under it, at the start edge', () => {
    mocks.reading = { kind: 'support' }
    const onOpenSupport = vi.fn()
    const root = render({ onOpenSupport })
    expect(root.findByType('ReadingSlip' as never).props.state).toEqual({ kind: 'support' })
    const offer = root.findByType('SupportOffer' as never)
    expect(offer.props.align).toBe('start')
    expect(offer.props.onPress).toBe(onOpenSupport)
  })

  it('Given the chrome, should close the page through the handler', () => {
    const onClose = vi.fn()
    const chrome = render({ onClose }).findByType('DayPageChrome' as never)
    ;(chrome.props.onClose as () => void)()
    expect(onClose).toHaveBeenCalledTimes(1)
  })

  it('Given no close handler, should hold no control', () => {
    expect(render({ onClose: undefined }).findAllByType('DayPageChrome' as never)).toHaveLength(0)
  })

  it('Given a footer, should fix it at the bottom and reserve its measured height under the content', () => {
    const root = render({ footer: createElement('Footer') })
    const footer = footerRootOf(root)
    act(() => {
      footer.props.onLayout({ nativeEvent: { layout: { height: 120 } } })
    })
    expect(root.findByType('ScrollView' as never).props.contentContainerStyle[2].paddingBottom).toBeGreaterThanOrEqual(120)
    expect(mocks.clearance.at(-1)).toBe(120)
  })

  it('Given a footer, should lift the commit above the home indicator by the onboarding lift, as board A.8 draws it', () => {
    const footer = footerRootOf(render({ footer: createElement('Footer') }))

    expect(flatten(footer.props.style)).toMatchObject({
      position: 'absolute',
      bottom: 0,
      paddingTop: sizes.onboardingFooterFalloff,
      paddingBottom: 34 + sizes.onboardingFooterLift,
    })
  })

  it('Given a footer, should stand it on a solid canvas ground that fades the page in above it, none of it catching a touch', () => {
    const footer = footerRootOf(render({ footer: createElement('Footer') }))
    const apron = footer.findByType('FooterApron' as never)
    const falloff = footer.findByType('FooterEdgeFalloff' as never)
    const ground = footer.find(
      (node) => nodeName(node) === 'View' && node.props.pointerEvents === 'none',
    )

    expect(apron.props).toMatchObject({ color: palettes.dark.background.base, height: 34 + sizes.onboardingFooterLift })
    expect(falloff.props).toMatchObject({ color: palettes.dark.background.base, height: sizes.onboardingFooterFalloff })
    expect(flatten(ground.props.style)).toMatchObject({
      position: 'absolute',
      top: sizes.onboardingFooterFalloff,
      bottom: 0,
      backgroundColor: palettes.dark.background.base,
    })
  })

  it('Given no footer, should register no haze clearance', () => {
    render()
    expect(mocks.clearance.every((value) => value === null)).toBe(true)
  })

  it('Given the page, should scroll as a page and never as a popup surface', () => {
    const root = render()
    expect(root.findAllByType('ScrollView' as never)).toHaveLength(1)
    expect(nodeName(root.findByType('DayPageChrome' as never).parent!)).not.toBe('ScrollView')
  })

  describe('words that could not be saved on this day', () => {
    const KEPT: KeptWordsOnDay = { note: 'Lo que escribí sin red.', ids: ['outbox-1'] }

    it("Given words kept aside on this day, should ask for this day's and hold them in a plate under her saved words, before the slip", () => {
      mocks.kept = KEPT
      const root = render({ origin: 'reopened' })

      expect(mocks.keptAskedFor).toContain(ENTRY.capturedAt)
      expect(order(root)).toEqual([
        expect.stringMatching(/^Text:/),
        'SectionHeader',
        'Plate',
        expect.stringMatching(/^Text:/),
        'DayWords',
        'KeptWordsPlate',
        'SectionHeader',
        'ReadingSlip',
      ])
      expect(root.findByType('KeptWordsPlate' as never).props.kept).toBe(KEPT)
    })

    it('Given a mood-only day with kept words, should offer them in the plate instead of a second add-words action', () => {
      mocks.kept = KEPT
      const onContinueWords = vi.fn()
      const root = render({ entry: { ...ENTRY, reflection: '' }, onAddWords: () => {}, onContinueWords })

      expect(root.findAllByType('Button' as never)).toHaveLength(0)
      expect(root.findByType('KeptWordsPlate' as never).props.onContinue).toBe(onContinueWords)
    })

    it('Given no kept words, should hold no plate', () => {
      expect(render().findAllByType('KeptWordsPlate' as never)).toHaveLength(0)
    })
  })
})

describe('[DayPage] while the reading is written', () => {
  beforeEach(() => {
    mocks.reading = { kind: 'waiting' }
    mocks.extras = null
    mocks.kept = null
    mocks.reserve = null
    mocks.waitStage = 2
  })

  it('Given words and a reading on its way, should reserve one title line and hand the clock stage to the slip', () => {
    const root = render()
    expect(mocks.reserve).toMatchObject({ reserving: true, replacedByTitle: false, lineHeight: 34 })
    expect(root.findByType('ReadingSlip' as never).props.waitStage).toBe(2)
  })

  it.each([0, 1, 2] as const)('Given the wait is at stage %i, should keep the title bar', (stage) => {
    mocks.waitStage = stage
    render()
    expect(mocks.reserve).toMatchObject({ reserving: true })
  })

  it('Given the rest line at stage 3, should collapse the reserve and its bar', () => {
    mocks.waitStage = 3
    render()
    expect(mocks.reserve).toMatchObject({ reserving: false, replacedByTitle: false })
  })

  it('Given the reading arrives with a title, should release the reserve to the title', () => {
    mocks.reading = READING
    render()
    expect(mocks.reserve).toMatchObject({ reserving: false, replacedByTitle: true })
  })

  it('Given no words, should reserve nothing', () => {
    mocks.reserve = null
    render({ entry: { ...ENTRY, reflection: '' } })
    expect(mocks.reserve).toBeNull()
  })

  it.each([
    { label: 'safetyConcern', props: { safetyConcern: true }, entry: ENTRY },
    { label: 'entry.safetyFlag', props: {}, entry: { ...ENTRY, safetyFlag: true } as Models.MoodEntry },
  ])('Given $label, should reserve no title and run no wait clock', ({ props, entry }) => {
    const root = render({ ...props, entry })
    expect(mocks.reserve).toMatchObject({ reserving: false })
    expect(root.findByType('ReadingSlip' as never).props).toMatchObject({ state: { kind: 'support' }, waitStage: 0 })
  })
})

describe('[DayPage] presentation', () => {
  beforeEach(() => {
    mocks.reading = READING
    mocks.extras = EXTRAS
    mocks.kept = null
  })

  const headers = (root: TestRenderer.ReactTestInstance) =>
    root.findAllByType('SectionHeader' as never).map((header) => header.props.title)

  it('Given reading-first, should lead with the reading and follow with the entry, then the reply and the thread', () => {
    const root = render({ origin: 'reopened', presentation: 'reading-first' })

    expect(headers(root)).toEqual(['day.reading.title', 'day.text.title', 'day.reply.title'])
    expect(order(root).filter((name) => ['ReadingSlip', 'Plate', 'ReplyBlock', 'ThreadCard'].includes(name))).toEqual([
      'ReadingSlip', 'Plate', 'ReplyBlock', 'ThreadCard',
    ])
  })

  it('Given reading-first, should fold the entry plainly at three lines with no falloff', () => {
    const words = render({ origin: 'reopened', presentation: 'reading-first' }).findByType('DayWords' as never)

    expect(words.props).toMatchObject({
      fold: 'plain',
      wholeUpTo: sizes.dayPage.wordsLines.preview,
      clampTo: sizes.dayPage.wordsLines.preview,
    })
  })

  it('Given no presentation, should keep the entry first at four lines with the falloff', () => {
    const root = render({ origin: 'reopened' })

    expect(headers(root)).toEqual(['day.text.title', 'day.reading.title', 'day.reply.title'])
    expect(root.findByType('DayWords' as never).props).toMatchObject({
      fold: 'falloff',
      wholeUpTo: sizes.dayPage.wordsLines.clamp,
    })
  })

  it.each([{ kind: 'off' }, { kind: 'none' }, { kind: 'support' }] as const)('Given reading-first and a %o reading, should keep the shipped entry-first order', (reading) => {
    mocks.reading = reading as DayReadingState
    const root = render({ origin: 'reopened', presentation: 'reading-first' })

    expect(root.findByType('DayWords' as never).props.fold).toBe('falloff')
    expect(headers(root)[0]).toBe('day.text.title')
  })

  it('Given a way to open a day, should hand it to the reading slip and nothing else', () => {
    const onOpenDay = vi.fn()
    const slip = render({ origin: 'reopened', onOpenDay }).findByType('ReadingSlip' as never)

    expect(slip.props.onOpenDay).toBe(onOpenDay)
  })
})

describe('[DayPage] edit today', () => {
  beforeEach(() => {
    mocks.reading = READING
    mocks.extras = EXTRAS
    mocks.kept = null
  })

  it('Given a way to edit today and words on the entry, should offer a visible compact button inside the entry plate', () => {
    const onEditToday = vi.fn()
    const root = render({ origin: 'reopened', onEditToday })
    const button = root.findByType('Button' as never)

    expect(button.props).toMatchObject({
      label: 'day.edit',
      accessibilityHint: 'day.edit.a11y-hint',
      size: 'compact',
      variant: 'secondary',
    })
    expect(button.props.leadingGlyph.props).toMatchObject({ name: 'write', size: sizes.button.compactGlyph })
    expect(root.findByType('Plate' as never).findAllByType('Button' as never)).toHaveLength(1)
    act(() => (button.props.onPress as () => void)())
    expect(onEditToday).toHaveBeenCalledTimes(1)
  })

  it('Given no way to edit today, should offer no button', () => {
    expect(render({ origin: 'reopened' }).findAllByType('Button' as never)).toHaveLength(0)
  })

  it('Given a way to edit today but no words, should offer none, since adding words is the other path', () => {
    const root = render({ entry: { ...ENTRY, reflection: ' ' }, origin: 'reopened', onEditToday: () => {} })

    expect(root.findAllByType('Button' as never)).toHaveLength(0)
  })
})

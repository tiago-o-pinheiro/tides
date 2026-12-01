import { existsSync, readFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { describe, expect, it, vi } from 'vitest'
import { createElement, type ReactNode } from 'react'
import TestRenderer, { act } from 'react-test-renderer'
import { colors, sizes, typography } from '@tides/styleguide'

vi.mock('react-native', () => {
  const host = (name: string) => (props: Record<string, unknown>) =>
    createElement(name, props, (props as { children?: ReactNode }).children)
  return {
    View: host('View'),
    Text: host('Text'),
    Pressable: host('Pressable'),
    StyleSheet: { create: (styleMap: unknown) => styleMap },
    Platform: { OS: 'ios', select: (choices: Record<string, unknown>) => choices.ios },
    useWindowDimensions: () => ({ fontScale: 1 }),
  }
})

vi.mock('react-native-reanimated', () => {
  const host = (name: string) => (props: Record<string, unknown>) =>
    createElement(name, props, (props as { children?: ReactNode }).children)
  const chainable = (): Record<string, unknown> => {
    const node: Record<string, unknown> = {}
    for (const key of ['duration', 'easing', 'delay', 'withInitialValues']) {
      node[key] = () => node
    }
    return node
  }
  return {
    default: { View: host('AnimatedView'), Text: host('Text') },
    FadeIn: { duration: () => chainable() },
    FadeInDown: { duration: () => chainable() },
    LinearTransition: { duration: () => chainable() },
    Easing: { bezier: () => (progress: number) => progress },
    useSharedValue: (initial: number) => ({ value: initial }),
    useAnimatedStyle: (build: () => unknown) => build(),
    withTiming: (value: number) => value,
    interpolateColor: (_value: number, _input: number[], output: string[]) => output[0],
  }
})

vi.mock('../../../../common/components', () => ({
  Glyph: (props: Record<string, unknown>) => createElement('Glyph', props),
}))

vi.mock('@tides/ui', () => ({
  Plate: (props: { children?: ReactNode }) => createElement('Plate', props, props.children),
  OpenMark: () => createElement('OpenMark'),
  usePressWash: () => ({ washStyle: {}, handlePressIn: () => {}, handlePressOut: () => {} }),
  QuietAction: (props: Record<string, unknown>) =>
    createElement('Pressable', props, createElement('Text', {}, props.label as ReactNode)),
}))

vi.mock('../../../../common/components/weekly-sky-art', () => ({ WeeklySkyArt: () => null }))

vi.mock('expo-haptics', () => ({
  impactAsync: () => Promise.resolve(),
  ImpactFeedbackStyle: { Light: 'light' },
}))

vi.mock('../../../language', () => ({
  useTranslate: () => (id: string) => id,
}))

vi.mock('../../components/horoscope-share-card', () => ({
  HoroscopeShareTrigger: (props: Record<string, unknown>) =>
    createElement('ShareTrigger', props),
  resolveShareLabelMotion: () => ({}),
  useSharePhase: () => ({ phase: 'idle', setPhase: () => {} }),
}))

vi.mock('../../../../common/hooks/use-reduce-motion', () => ({ useReduceMotion: () => false }))

vi.mock('../../../../common/hooks/use-drift-transition', () => ({
  useDriftTransition: () => ({ entering: {}, exiting: {} }),
}))

vi.mock('./weekly-reading/reading-modal', () => ({
  ReadingModal: (props: Record<string, unknown>) =>
    props.visible === true ? createElement('ReadingModal', props) : null,
}))

vi.mock('../../../language', () => ({
  useTranslate: () => (id: string) => id,
}))

vi.mock('expo-haptics', () => ({
  impactAsync: async () => {},
  ImpactFeedbackStyle: { Light: 'light' },
}))

import { TopSlot } from './top-slot'
import type { TopSlotProps } from './top-slot.types'
import type { WeeklyReadingProps } from './weekly-reading'

const readingProps: WeeklyReadingProps = {
  eyebrow: 'this week · Aug 24 – 31',
  title: 'The week asks for less',
  body: 'Some of it will keep.\n\nThe rest can wait.',
  weekRange: 'Aug 24 – 31',
  weekStartIso: '2026-08-24T00:00:00.000Z',
  weekEndIso: '2026-08-31T00:00:00.000Z',
  constellationSign: 'leo',
  dateLine: 'closest on Aug 27',
  a11yLabel: 'this week. The week asks for less. Some of it will keep.',
  a11yHintOpen: 'Opens the full reading for the week.',
  reduceMotion: true,
}

const flowingReadingProps: WeeklyReadingProps = {
  ...readingProps,
  body: 'Some of it will keep. The rest can wait, and the sky will not ask twice. What stays?',
}

const render = (props: TopSlotProps & { card?: boolean }): TestRenderer.ReactTestRenderer => {
  let renderer: TestRenderer.ReactTestRenderer | null = null
  act(() => {
    renderer = TestRenderer.create(createElement(TopSlot, props))
  })
  if (renderer === null) throw new Error('TopSlot did not render')
  return renderer
}

const pressablesOf = (renderer: TestRenderer.ReactTestRenderer) =>
  renderer.root.findAllByType('Pressable' as never)

describe('[TopSlot] which answer it mounts', () => {
  it('Given no slot, should mount nothing at all', () => {
    expect(render({ kind: 'none' }).toJSON()).toBeNull()
  })

  it('Given a reading, should mount its opening sentence as the page s voice and the link that opens the rest', () => {
    const texts = render({ kind: 'reading', props: readingProps })
      .root.findAllByType('Text' as never)
      .map((node) => node.props.children)

    expect(texts).toEqual(['Some of it will keep.', 'notice.horoscope.read-whole'])
  })

  it('Given a reading, should leave the eyebrow and the title to the popup rather than the canvas', () => {
    const texts = render({ kind: 'reading', props: readingProps })
      .root.findAllByType('Text' as never)
      .map((node) => node.props.children)

    expect(texts).not.toContain(readingProps.title)
    expect(texts).not.toContain(readingProps.eyebrow)
  })

  it('Given a body authored as one flowing piece, should speak its first sentence and no more', () => {
    const texts = render({ kind: 'reading', props: flowingReadingProps })
      .root.findAllByType('Text' as never)
      .map((node) => node.props.children)

    expect(texts).toEqual(['Some of it will keep.', 'notice.horoscope.read-whole'])
  })

  it('Given a reading, should never clamp the lead — the mid-word cut is the defect this replaces', () => {
    const lead = render({ kind: 'reading', props: readingProps })
      .root.findAllByType('Text' as never)
      .find((node) => node.props.children === 'Some of it will keep.')

    expect(lead?.props.numberOfLines).toBeUndefined()
    expect(lead?.props.ellipsizeMode).toBeUndefined()
  })

  it('Given a reading, should speak the title it no longer shows, then the lead', () => {
    const pressable = pressablesOf(render({ kind: 'reading', props: readingProps }))[0]

    expect(pressable?.props.accessibilityLabel).toBe(
      `${readingProps.title}. Some of it will keep.`,
    )
    expect(pressable?.props.accessibilityHint).toBe(readingProps.a11yHintOpen)
    expect(pressable?.props.accessibilityRole).toBe('button')
  })

  it('Given a reading still gathering, should hold the slot with one quiet line and no press target', () => {
    const renderer = render({ kind: 'pending' })
    const texts = renderer.root.findAllByType('Text' as never).map((node) => node.props.children)

    expect(texts).toEqual(['notice.horoscope.pending'])
    expect(pressablesOf(renderer)).toHaveLength(0)
  })

  it('Given a reading still gathering, should announce its arrival politely rather than interrupt', () => {
    const slot = render({ kind: 'pending' }).root.findByType('AnimatedView' as never)
    expect(slot.props.accessibilityLiveRegion).toBe('polite')
  })

  it('Given an invitation, should mount the invitation copy and its action', () => {
    const texts = render({ kind: 'invitation', onOpenPaywall: () => {} })
      .root.findAllByType('Text' as never)
      .map((node) => node.props.children)

    expect(texts).toContain('eco.preview.horoscope.title')
    expect(texts).toContain('eco.preview.horoscope.invitation')
    expect(texts).toContain('paywall.glimpse.cta')
  })
})

describe('[TopSlot] the reading opens a popup rather than stretching the page', () => {
  it('Given a reading at rest, should mount no modal', () => {
    const renderer = render({ kind: 'reading', props: readingProps })
    expect(renderer.root.findAllByType('ReadingModal' as never)).toHaveLength(0)
  })

  it('Given a press on the face, should open the reading modal', () => {
    const renderer = render({ kind: 'reading', props: readingProps })
    act(() => {
      pressablesOf(renderer)[0]!.props.onPress()
    })
    expect(renderer.root.findAllByType('ReadingModal' as never)).toHaveLength(1)
  })

  it('Given the popup opened, should hand it the whole body and the week s eyebrow the canvas no longer shows', () => {
    const renderer = render({ kind: 'reading', props: flowingReadingProps })
    act(() => {
      pressablesOf(renderer)[0]!.props.onPress()
    })
    const modal = renderer.root.findByType('ReadingModal' as never)

    expect(modal.props.body).toBe(flowingReadingProps.body)
    expect(modal.props.eyebrow).toBe(flowingReadingProps.eyebrow)
    expect(String(modal.props.body).length).toBeGreaterThan('Some of it will keep.'.length)
  })
})

describe('[TopSlot] the page has exactly one tappable object', () => {
  it('Given a reading at rest, should offer one press target and no other', () => {
    expect(pressablesOf(render({ kind: 'reading', props: readingProps }))).toHaveLength(1)
  })

  it('Given an invitation, should offer one press target and no other', () => {
    expect(pressablesOf(render({ kind: 'invitation', onOpenPaywall: () => {} }))).toHaveLength(1)
  })

  it('Given no slot, should offer none', () => {
    expect(pressablesOf(render({ kind: 'none' }))).toHaveLength(0)
  })
})

describe('[TopSlot] the sage anchor stays spent on the header', () => {
  it("Given an invitation, should carry the secondary tone — never sage", () => {
    const action = render({ kind: 'invitation', onOpenPaywall: () => {} })
      .root.findAllByType('Pressable' as never)
      .find((node) => node.props.label === 'paywall.glimpse.cta')

    expect(action?.props.tone).toBe('secondary')
  })
})

describe('[TopSlot] the sigil leaves the canvas with the face', () => {
  it('Given a reading at rest, should draw no sigil — the constellation belongs to the popup s chrome', () => {
    const renderer = render({ kind: 'reading', props: readingProps })

    expect(renderer.root.findAllByType('Glyph' as never)).toHaveLength(0)
  })
})

describe('[TopSlot] the reading is an item on bare paper', () => {
  const plateOf = (renderer: TestRenderer.ReactTestRenderer) =>
    renderer.root
      .findAllByType('View' as never)
      .find((node) => node.props.style?.backgroundColor === colors.surface.raised)

  it.each([
    ['reading', { kind: 'reading', props: readingProps } as TopSlotProps],
    ['pending', { kind: 'pending' } as TopSlotProps],
    ['invitation', { kind: 'invitation', onOpenPaywall: () => {} } as TopSlotProps],
  ])('Given %s, should stand on the canvas rather than on a plate', (_name, props) => {
    expect(plateOf(render(props))).toBeUndefined()
  })

  const alignmentsOf = (renderer: TestRenderer.ReactTestRenderer): readonly unknown[] =>
    renderer.root
      .findAllByType('Text' as never)
      .filter((node) => node.props.style !== undefined)
      .map((node) => {
        const style = Array.isArray(node.props.style)
          ? Object.assign({}, ...node.props.style)
          : node.props.style
        return style.textAlign
      })

  it.each([
    ['reading', { kind: 'reading', props: readingProps } as TopSlotProps, ['center', 'center']],
    ['pending', { kind: 'pending' } as TopSlotProps, ['center']],
    [
      'invitation',
      { kind: 'invitation', onOpenPaywall: () => {} } as TopSlotProps,
      ['center', 'center'],
    ],
  ])(
    'Given %s, should centre every line, so the slot never shifts as one answer replaces another',
    (_name, props, expected) => {
      expect(alignmentsOf(render(props))).toEqual(expected)
    },
  )

  it('Given a reading, should typeset the line that opens it as a control rather than as prose', () => {
    const link = render({ kind: 'reading', props: readingProps })
      .root.findAllByType('Text' as never)
      .find((node) => node.props.children === 'notice.horoscope.read-whole')
    const linkStyle = Array.isArray(link?.props.style)
      ? Object.assign({}, ...link.props.style)
      : link?.props.style

    expect(linkStyle.fontFamily).toBe(typography.action.fontFamily)
    expect(typography.action.fontFamily).toMatch(/^DMSans/)
    expect(typography.voice.fontFamily).not.toMatch(/^DMSans/)
  })

  it('Given a reading, should carry no run dots — five static dots promise pages that do not exist', () => {
    const dots = render({ kind: 'reading', props: readingProps })
      .root.findAllByType('View' as never)
      .filter(
        (node) =>
          node.props.style?.borderRadius === sizes.almanac.runDot.center / 2 ||
          node.props.style?.borderRadius === sizes.almanac.runDot.edge / 2,
      )

    expect(dots).toHaveLength(0)
  })

  it('Given a reading, should leave its full press target geometrically bare', () => {
    const pressable = pressablesOf(render({ kind: 'reading', props: readingProps }))[0]

    expect(pressable?.props.style).toBeUndefined()
    expect(pressable?.findAllByType('AnimatedView' as never)).toHaveLength(0)
  })
})

describe('[TopSlot] only the invitation text answers the reading press', () => {
  const voiceSource = readFileSync(
    fileURLToPath(new URL('./reading-voice/reading-voice.tsx', import.meta.url).href),
    'utf8',
  )
  const stylesSource = readFileSync(
    fileURLToPath(new URL('./reading-voice/styles.ts', import.meta.url).href),
    'utf8',
  )
  const linkPressSource = readFileSync(
    fileURLToPath(
      new URL('./reading-voice/hooks/use-reading-link-press.ts', import.meta.url).href,
    ),
    'utf8',
  )
  const oldWashPath = fileURLToPath(
    new URL('./reading-voice/hooks/use-reading-wash.ts', import.meta.url).href,
  )

  it('should animate the read-whole line while leaving the lead still', () => {
    expect(voiceSource).toMatch(/<Animated\.Text\s+style=\{\[styles\.link, linkStyle\]\}/)
    expect(voiceSource).toMatch(/<Text style=\{styles\.lead\}/)
    expect(voiceSource.slice(voiceSource.indexOf('<ReadingSlotFrame>'))).not.toMatch(/<Animated\.View/)
  })

  it('should have no reading-wide card geometry, fill, shadow, scale, or wash hook', () => {
    expect(stylesSource.slice(stylesSource.indexOf('lead:'))).not.toMatch(
      /backgroundColor|borderRadius|borderWidth|padding|shadow|transform/,
    )
    expect(linkPressSource).not.toMatch(/backgroundColor|borderRadius|scale|transform|sage/)
    expect(voiceSource).not.toMatch(/useReadingWash/)
    expect(voiceSource.slice(voiceSource.indexOf('<ReadingSlotFrame>'))).not.toMatch(/styles\.wash/)
    expect(existsSync(oldWashPath)).toBe(false)
  })

  it('should keep the full reading as the sole press target', () => {
    const renderer = render({ kind: 'reading', props: readingProps })
    const pressables = pressablesOf(renderer)

    expect(pressables).toHaveLength(1)
    expect(pressables[0]?.props.accessibilityRole).toBe('button')
    expect(pressables[0]?.findAllByType('Text' as never)).toHaveLength(2)
  })
})

describe('[I.2] horoscope plate', () => {
  it('shows the label, week, title and opening paragraph with a font ceiling on every text', () => {
    const tree = render({ kind: 'reading', props: flowingReadingProps, card: true })
    expect(tree.root.findAllByType('Plate' as never)).toHaveLength(1)
    const texts = tree.root.findAllByType('Text' as never)
    expect(texts.map((node) => node.props.children)).toEqual([
      'echoes.sky.horoscope', readingProps.weekRange, readingProps.title, flowingReadingProps.body,
    ])
    expect(texts.every((node) => typeof node.props.maxFontSizeMultiplier === 'number')).toBe(true)
    expect(tree.root.findAllByType('ShareTrigger' as never)).toHaveLength(0)
    act(() => tree.unmount())
  })
  it('opens the existing whole reading on deliberate press without putting share on the resting plate', () => {
    const tree = render({ kind: 'reading', props: readingProps, card: true })
    expect(tree.root.findAllByType('ReadingModal' as never)).toHaveLength(0)
    act(() => pressablesOf(tree)[0]!.props.onPress())
    expect(tree.root.findByType('ReadingModal' as never).props.body).toBe(readingProps.body)
    expect(tree.root.findAllByType('ShareTrigger' as never)).toHaveLength(0)
    act(() => tree.unmount())
  })
})

import { describe, expect, it, vi } from 'vitest'
import { createElement } from 'react'
import TestRenderer, { act } from 'react-test-renderer'
import { sizes, spacing, typography } from '@tides/styleguide'

vi.mock('react-native', () => {
  const primitive =
    (name: string) => (props: Record<string, unknown>) =>
      createElement(name, props, (props as { children?: unknown }).children as never)
  return {
    View: primitive('View'),
    Text: primitive('Text'),
    StyleSheet: { create: <T,>(styles: T) => styles },
  }
})
vi.mock('react-native-reanimated', () => {
  const primitive =
    (name: string) => (props: Record<string, unknown>) =>
      createElement(name, props, (props as { children?: unknown }).children as never)
  return {
    default: { View: primitive('AnimatedView') },
    LayoutAnimationConfig: primitive('LayoutAnimationConfig'),
    Easing: { bezier: () => (progress: number) => progress },
  }
})
vi.mock('../../tides-signature', () => ({
  TidesSignature: (props: Record<string, unknown>) => createElement('TidesSignature', props),
}))
vi.mock('../day-words', () => ({
  DayWords: (props: { text: string; more?: unknown }) =>
    createElement('DayWords', props, createElement('Text', null, props.text), props.more as never),
}))
vi.mock('./reading-relation', () => ({
  ReadingRelation: (props: Record<string, unknown>) => createElement('ReadingRelation', props),
}))
vi.mock('./hooks/use-slip-arrival', () => ({
  useSlipArrival: <State,>(state: State) => ({ shown: state, arrival: 0, contentStyle: { opacity: 1 } }),
}))
vi.mock('@tides/ui', () => ({
  Button: (props: Record<string, unknown>) => createElement('Button', props),
  ChromeGlyph: (props: Record<string, unknown>) => createElement('ChromeGlyph', props),
  Skeleton: (props: Record<string, unknown>) =>
    createElement('Skeleton', props, (props as { children?: unknown }).children as never),
  SkeletonText: (props: Record<string, unknown>) => createElement('SkeletonText', props),
  Plate: (props: Record<string, unknown>) =>
    createElement('Plate', props, (props as { children?: unknown }).children as never),
}))
vi.mock('@tides/ui/theme', async () => {
  const { palettes } = await vi.importActual<typeof import('@tides/styleguide')>('@tides/styleguide')
  return {
    useTheme: () => ({ colors: palettes.dark, scheme: 'dark' }),
    byScheme: <T,>(build: (colors: unknown) => T) => () => build(palettes.dark),
  }
})
vi.mock('../../../../../common/components/wait-line', () => ({
  WaitLine: (props: Record<string, unknown>) => createElement('WaitLine', props),
}))
vi.mock('../../../../../common/hooks/use-capped-line-height', () => ({
  useCappedLineHeight: (lineHeight: number) => lineHeight,
}))
vi.mock('../../../../language', () => ({
  useTranslate: () => (key: string, vars?: Record<string, string>) =>
    vars ? `${key}(${Object.values(vars).join('|')})` : key,
}))

import { ReadingSlip, type SlipState } from './reading-slip'

const render = (state: SlipState, props: Omit<Partial<Parameters<typeof ReadingSlip>[0]>, 'state'> = {}) => {
  let renderer!: TestRenderer.ReactTestRenderer
  act(() => {
    renderer = TestRenderer.create(createElement(ReadingSlip, { state, ...props }))
  })
  return renderer.root
}

const texts = (root: TestRenderer.ReactTestInstance): string[] =>
  root.findAllByType('Text' as never).map((node) => String(node.props.children))

const flatten = (style: unknown): Record<string, unknown> =>
  Array.isArray(style)
    ? Object.assign({}, ...style.filter(Boolean).map(flatten))
    : ((style ?? {}) as Record<string, unknown>)

const READING: Extract<SlipState, { kind: 'reading' }> = {
  kind: 'reading',
  reading: { title: 'La reunión', paragraphs: ['Hablas de la reunión.'], question: '¿Qué dirías?' },
}

describe('[ReadingSlip] reply invitation', () => {
  it.each([
    [{}, true],
    [{ turns: 1 }, false],
    [{ turns: 2 }, false],
    [{ turns: 3 }, false],
    [{ canReply: false }, false],
    [{ support: true }, false],
    [{ onReply: undefined }, false],
  ])('Given %o, should offer Responder: %s', (overrides, visible) => {
    const root = render(READING, { canReply: true, turns: 0, onReply: vi.fn(), ...overrides })
    expect(root.findAllByType('Button' as never)).toHaveLength(visible ? 1 : 0)
  })

  it('Given no question, should offer no reply', () => {
    const state: SlipState = { ...READING, reading: { ...READING.reading, question: null } }
    expect(render(state, { canReply: true, onReply: vi.fn() }).findAllByType('Button' as never)).toHaveLength(0)
  })

  it('Given Responder, should be a compact cream button with the reply glyph that uses the supplied handler', () => {
    const onReply = vi.fn()
    const action = render(READING, { canReply: true, onReply }).findByType('Button' as never)
    expect(action.props).toMatchObject({ label: 'day.reply.action', size: 'compact', variant: 'secondary' })
    const glyph = (action.props.leadingGlyph as { props: Record<string, unknown> }).props
    expect(glyph).toMatchObject({ name: 'reply', size: sizes.button.compactGlyph })
    act(() => action.props.onPress())
    expect(onReply).toHaveBeenCalledOnce()
  })
})

describe('[ReadingSlip] column', () => {
  it('Given a reading, should order the signature, the idea, the thought eyebrow with its question and the reply', () => {
    const root = render(READING, { canReply: true, onReply: vi.fn() })
    const order = root
      .findAll((node) => ['TidesSignature', 'DayWords', 'Text', 'Button'].includes(String(node.type)))
      .filter((node) => String(node.type) !== 'Text' || String(node.parent?.type) !== 'DayWords')
      .map((node) => String(node.type) === 'Text' ? String(node.props.children) : String(node.type))
    expect(order).toEqual(['TidesSignature', 'DayWords', 'day.question.eyebrow', '¿Qué dirías?', 'Button'])
    expect(root.findByType('TidesSignature' as never).props.label).toBe('day.reading.signature')
  })

  it('Given a reading, should hand the idea to the reading-voice words clamped to the idea line budget, with the full-reading label', () => {
    const words = render(READING).findByType('DayWords' as never)
    expect(words.props).toMatchObject({
      text: 'Hablas de la reunión.',
      voice: 'reading',
      wholeUpTo: 10,
      clampTo: 10,
      readMoreLabel: 'day.reading.more',
    })
    expect(words.props.more).toBeUndefined()
  })

  it('Given more paragraphs, should keep them behind the idea as its rest, in the reading voice', () => {
    const root = render({ ...READING, reading: { ...READING.reading, paragraphs: ['Primero.', 'Segundo.', 'Tercero.'] } })
    const words = root.findByType('DayWords' as never)
    expect(words.props.text).toBe('Primero.')
    expect(texts(words)).toEqual(['Primero.', 'Segundo.', 'Tercero.'])
    for (const text of words.findAllByType('Text' as never).slice(1)) {
      expect(text.props.maxFontSizeMultiplier).toBe(sizes.fontScaleCeiling.body)
      expect(flatten(text.props.style)).toMatchObject({
        fontFamily: typography.voice.fontFamily,
      })
    }
  })

  it('Given the thought eyebrow, should cap its growth at the eyebrow ceiling', () => {
    const eyebrow = render(READING).findAllByType('Text' as never).find((node) => node.props.children === 'day.question.eyebrow')
    expect(eyebrow?.props.maxFontSizeMultiplier).toBe(sizes.fontScaleCeiling.eyebrow)
  })
})

describe('[ReadingSlip] echo', () => {
  const echo = { text: 'Otra vez la reunión.', moodEntryId: 'old', localDayKey: '2026-10-01', lead: 'Hace dos semanas.', after: 1 }

  it('Given evidence, should put one dated well and its lead above the idea', () => {
    const root = render({ ...READING, reading: { ...READING.reading, echo } }, { canReply: true, onReply: vi.fn() })
    const relation = root.findByType('ReadingRelation' as never)
    const date = 'journey.date.weekday.short.4 1 you.birth.date.month.short.oct'
    expect(relation.props.lead).toBe(echo.lead)
    expect(relation.props.slot).toEqual({ wells: [{ quote: echo.text, date, entryId: echo.moodEntryId }], connector: null })
    const order = root
      .findAll((node) => ['ReadingRelation', 'DayWords'].includes(String(node.type)))
      .map((node) => String(node.type))
    expect(order).toEqual(['ReadingRelation', 'DayWords'])
  })

  it('Given no echo, should leave no relation slot', () => {
    expect(render(READING).findAllByType('ReadingRelation' as never)).toHaveLength(0)
  })
})

describe('[ReadingSlip]', () => {
  it("Given any state, should be the screen's one raised plate", () => {
    expect(render({ kind: 'waiting' }).findByType('Plate' as never).props.variant).toBe('raised')
  })

  it('Given the reading is on its way, should breathe the wait line at the start edge', () => {
    const wait = render({ kind: 'waiting' }).findByType('WaitLine' as never)
    expect(wait.props).toMatchObject({ state: 'waiting', align: 'start', reflectionsEnabled: true })
  })

  it('Given an entry kept offline, should say the reading comes with the connection', () => {
    expect(render({ kind: 'offline' }).findByType('WaitLine' as never).props.state).toBe('offline')
  })

  it('Given a mood-only day, should hold the reading with no question', () => {
    const root = render({
      kind: 'reading',
      reading: { title: 'Un día sin más', paragraphs: ['Hoy no hay palabras.'], question: null },
    })
    expect(root.findByType('DayWords' as never).props.text).toBe('Hoy no hay palabras.')
    expect(texts(root).filter((text) => text.startsWith('day.question'))).toEqual([])
  })

  it('Given a safety concern, should carry the shipped support copy and nothing else', () => {
    const root = render({ kind: 'support' })
    expect(texts(root)).toEqual(['today.insight.support.title', 'today.insight.support.body'])
    expect(root.findAllByType('DayWords' as never)).toHaveLength(0)
  })
})

describe('[ReadingSlip] arrival', () => {
  it('Given any state, should hold its content in one animated block under the signature, its own layout motion skipped', () => {
    const root = render({ kind: 'waiting' })
    const config = root.findByType('LayoutAnimationConfig' as never)

    expect(config.props).toMatchObject({ skipEntering: true, skipExiting: true })
    expect(config.findByType('AnimatedView' as never).props.style).toEqual({ opacity: 1 })
    expect(config.findByType('AnimatedView' as never).findAllByType('WaitLine' as never)).toHaveLength(1)
  })
})

describe('[ReadingSlip] type ceiling', () => {
  it('Given the support state, should let every line grow to the body ceiling', () => {
    const lines = render({ kind: 'support' }).findAllByType('Text' as never)

    expect(lines.length).toBeGreaterThan(0)
    for (const line of lines) expect(line.props.maxFontSizeMultiplier).toBe(sizes.fontScaleCeiling.body)
  })

  it.each(['waiting', 'offline'] as const)('Given the %s line, should let it grow to the body ceiling too', (kind) => {
    expect(render({ kind }).findByType('WaitLine' as never).props.fontScaleCeiling).toBe(sizes.fontScaleCeiling.body)
  })
})

describe('[ReadingSlip] wait stage', () => {
  const breathing = (root: TestRenderer.ReactTestInstance) => root.findByType('TidesSignature' as never).props.breathing

  it.each([
    [0, true],
    [1, true],
    [2, true],
    [3, false],
  ] as const)('Given a waiting reading at stage %d, should breathe the signature: %s', (stage, breathes) => {
    expect(breathing(render({ kind: 'waiting' }, { waitStage: stage }))).toBe(breathes)
  })

  it.each([0, 1, 2, 3] as const)('Given a waiting reading at stage %d, should hand the stage to the wait line', (stage) => {
    expect(render({ kind: 'waiting' }, { waitStage: stage }).findByType('WaitLine' as never).props.stage).toBe(stage)
  })

  it.each([{ kind: 'support' }, { kind: 'offline' }, READING] as SlipState[])(
    'Given the $kind state at every stage, should keep the signature still',
    (state) => {
      for (const stage of [0, 1, 2, 3] as const) {
        expect(breathing(render(state, { waitStage: stage }))).toBe(false)
      }
    },
  )
})

describe('[ReadingSlip] wait bars', () => {
  const WAITING: SlipState = { kind: 'waiting' }

  it.each([0, 1, 2] as const)('Given the wait is at stage %i, should draw the reading bars under the wait line', (waitStage) => {
    const root = render(WAITING, { waitStage })
    const bars = root.findByType('SkeletonText' as never)

    expect(bars.props).toEqual({ lines: sizes.skeleton.readingLines, lineHeight: typography.voice.lineHeight })
    expect(flatten(root.findByType('Skeleton' as never).props.style)).toEqual({ marginTop: spacing[3] })
    expect(root.findByType('WaitLine' as never)).toBeDefined()
  })

  it('Given the rest line at stage 3, should close the plate to the signature and the line', () => {
    const root = render(WAITING, { waitStage: 3 })

    expect(root.findAllByType('SkeletonText' as never)).toHaveLength(0)
    expect(root.findAllByType('WaitLine' as never)).toHaveLength(1)
  })

  it.each([['offline'], ['support']] as const)('Given kind %s, should draw no bars because nothing is being written', (kind) => {
    const root = render({ kind } as SlipState)

    expect(root.findAllByType('SkeletonText' as never)).toHaveLength(0)
  })

  it('Given a reading, should draw no bars', () => {
    expect(render(READING).findAllByType('SkeletonText' as never)).toHaveLength(0)
  })

  it('Given the bars, should hide them from screen readers through the label-less group', () => {
    expect(render(WAITING).findByType('Skeleton' as never).props.accessibilityLabel).toBeUndefined()
  })
})

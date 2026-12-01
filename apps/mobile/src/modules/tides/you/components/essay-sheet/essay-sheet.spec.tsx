import { describe, expect, it, vi } from 'vitest'
import { createElement, type ReactNode } from 'react'
import TestRenderer, { act } from 'react-test-renderer'
import { type Models } from '@tides/models'
import { colors, sizes } from '@tides/styleguide'

const env = vi.hoisted(() => ({ announcements: [] as string[] }))

vi.mock('react-native', () => {
  const primitive = (name: string) => (props: Record<string, unknown>) =>
    createElement(name, props, (props as { children?: ReactNode }).children)
  return {
    View: primitive('View'),
    StyleSheet: { create: (styles: unknown) => styles },
    AccessibilityInfo: {
      announceForAccessibility: (message: string) => {
        env.announcements.push(message)
      },
    },
  }
})

vi.mock('react-native-reanimated', () => ({
  default: { View: (props: Record<string, unknown>) => createElement('AnimatedView', props) },
  useSharedValue: (initial: number) => ({ value: initial }),
  useAnimatedStyle: (build: () => Record<string, unknown>) => build(),
  withTiming: (toValue: number) => toValue,
  Easing: { bezier: () => (progress: number) => progress },
}))

vi.mock('../../../../../common/hooks/use-reduce-motion', () => ({ useReduceMotion: () => false }))
vi.mock('../../../../../common/components/popup-scaffold', () => ({
  PopupSheet: (props: Record<string, unknown>) =>
    createElement('PopupSheet', props, props.identity as ReactNode),
}))
vi.mock('../../../../language', () => ({ useTranslate: () => (id: string) => id }))
vi.mock('./essay-sheet-foot', () => ({
  EssaySheetFoot: (props: Record<string, unknown>) => createElement('EssaySheetFoot', props),
}))

import { EssaySheet } from './essay-sheet'

const ESSAY: Models.Essay = {
  id: 'a',
  tags: ['general'],
  title: 'What is here, now',
  body: 'Opening.\n\nMore.',
}

const props = (overrides: Record<string, unknown> = {}) => ({
  essay: ESSAY,
  visible: true,
  isKept: false,
  keptFull: false,
  onClose: vi.fn(),
  onKeep: vi.fn(),
  onUnkeep: vi.fn(),
  onDecline: vi.fn(),
  ...overrides,
})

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

const mount = (initial: ReturnType<typeof props>) => {
  let tree: TestRenderer.ReactTestRenderer | null = null
  act(() => {
    tree = TestRenderer.create(createElement(EssaySheet, initial))
  })
  const rendered = tree as unknown as TestRenderer.ReactTestRenderer
  return {
    rendered,
    sheet: () => rendered.root.findByType('PopupSheet' as never).props,
    update: (next: ReturnType<typeof props>) =>
      act(() => rendered.update(createElement(EssaySheet, next))),
  }
}

describe('[EssaySheet]', () => {
  it('Given an essay, should read it in the essay register with an empty crown and the full text', () => {
    const { sheet } = mount(props())

    expect(sheet().bodyRegister).toBe('essay')
    expect(sheet().emblem).toBeNull()
    expect(sheet().title).toBe(ESSAY.title)
    expect(sheet().body).toBe(ESSAY.body)
    expect(sheet().visible).toBe(true)
    expect(sheet().closeA11yLabel).toBe('popup.action.close')
  })

  it('Given the essay is not kept, should name it by its title alone', () => {
    expect(mount(props()).sheet().a11yLabel).toBe('What is here, now')
  })

  it('Given the essay is kept, should say Kept before the title', () => {
    expect(mount(props({ isKept: true })).sheet().a11yLabel).toBe('you.essay.kept. What is here, now')
  })

  it('Given the dot slot, should reserve the same fixed box kept or not so the title never moves', () => {
    for (const isKept of [false, true]) {
      const { rendered } = mount(props({ isKept }))
      const slot = rendered.root.findAllByType('View' as never)[0]
      const dot = rendered.root.findByType('AnimatedView' as never)

      expect(flatten(slot?.props.style).width).toBe(sizes.you.essay.keptDot)
      expect(flatten(slot?.props.style).height).toBe(sizes.you.essay.keptDot)
      expect(slot?.props.accessibilityElementsHidden).toBe(true)
      expect(flatten(dot.props.style).backgroundColor).toBe(colors.sage.ink)
      expect(flatten(dot.props.style).opacity).toBe(isKept ? 1 : 0)
    }
  })

  it('Given the foot, should hand it the state and the three verbs untouched', () => {
    const onKeep = vi.fn()
    const onUnkeep = vi.fn()
    const onDecline = vi.fn()
    const { rendered } = mount(props({ isKept: true, keptFull: true, onKeep, onUnkeep, onDecline }))
    const foot = (
      (rendered.root.findByType('PopupSheet' as never).props.foot as { props: Record<string, unknown> })
    ).props

    expect(foot.isKept).toBe(true)
    expect(foot.keptFull).toBe(true)
    expect(foot.onKeep).toBe(onKeep)
    expect(foot.onUnkeep).toBe(onUnkeep)
    expect(foot.onDecline).toBe(onDecline)
  })

  it('Given the reader keeps it while reading, should announce it once and not on first open', () => {
    env.announcements = []
    const { update } = mount(props())
    expect(env.announcements).toEqual([])

    update(props({ isKept: true }))
    expect(env.announcements).toEqual(['you.essay.announce.kept'])

    update(props({ isKept: true }))
    expect(env.announcements).toEqual(['you.essay.announce.kept'])
  })

  it('Given the reader stops keeping it, should announce that too', () => {
    env.announcements = []
    const { update } = mount(props({ isKept: true }))

    update(props({ isKept: false }))

    expect(env.announcements).toEqual(['you.essay.announce.unkept'])
  })

  it('Given a change made while the sheet is closed, should stay silent', () => {
    env.announcements = []
    const { update } = mount(props({ visible: false }))

    update(props({ visible: false, isKept: true }))

    expect(env.announcements).toEqual([])
  })
})

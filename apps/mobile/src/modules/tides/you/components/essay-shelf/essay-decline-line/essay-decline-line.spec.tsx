import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { createElement, type ReactNode } from 'react'
import TestRenderer, { act } from 'react-test-renderer'
import { colors, duration, sizes, spacing, typography } from '@tides/styleguide'

const env = vi.hoisted(() => ({
  screenReader: false,
  reduceMotion: false,
  focused: [] as number[],
}))

vi.mock('react-native', () => {
  const primitive = (name: string) => (props: Record<string, unknown>) =>
    createElement(name, props, (props as { children?: ReactNode }).children)
  return {
    View: primitive('View'),
    Text: primitive('Text'),
    StyleSheet: { create: (styles: unknown) => styles },
    AccessibilityInfo: {
      isScreenReaderEnabled: () => Promise.resolve(env.screenReader),
      setAccessibilityFocus: (handle: number) => {
        env.focused.push(handle)
      },
    },
    findNodeHandle: () => 7,
    useWindowDimensions: () => ({ width: 390, height: 844, scale: 3, fontScale: 1 }),
    Platform: { OS: 'ios', select: (spec: Record<string, unknown>) => spec.ios },
  }
})

vi.mock('react-native-reanimated', () => ({
  Easing: { bezier: () => (progress: number) => progress },
}))

vi.mock('../../../../../../common/hooks/use-reduce-motion', () => ({
  useReduceMotion: () => env.reduceMotion,
}))
vi.mock('../../../../../language', () => ({ useTranslate: () => (id: string) => id }))
vi.mock('@tides/ui', () => ({
  QuietAction: (props: Record<string, unknown>) => createElement('QuietAction', props),
}))

import { EssayDeclineLine } from './essay-decline-line'

const SHEET_CLOSED_MS = duration.slow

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

const render = (onRestore = vi.fn(), onExpire = vi.fn()) => {
  let tree: TestRenderer.ReactTestRenderer | null = null
  act(() => {
    tree = TestRenderer.create(createElement(EssayDeclineLine, { onRestore, onExpire }))
  })
  return { tree: tree as unknown as TestRenderer.ReactTestRenderer, onRestore, onExpire }
}

const settle = () => act(async () => {})

describe('[EssayDeclineLine]', () => {
  beforeEach(() => {
    vi.useFakeTimers()
    env.screenReader = false
    env.reduceMotion = false
    env.focused = []
  })
  afterEach(() => {
    vi.useRealTimers()
  })

  it('Given the decline, should say it once and offer one way back, both wrapping rather than clipping', () => {
    const { tree } = render()
    const note = tree.root.findByType('Text' as never)
    const action = tree.root.findByType('QuietAction' as never)

    expect(note.props.children).toBe('you.essay.declined')
    expect(flatten(note.props.style).fontFamily).toBe(typography.body.fontFamily)
    expect(flatten(note.props.style).color).toBe(colors.text.tertiary)
    expect(note.props.numberOfLines).toBeUndefined()
    expect(action.props.label).toBe('you.essay.action.restore')
    expect(action.props.tone).toBe('secondary')
  })

  it('Given the line stands where the plate stood, should clear the comfortable target and wrap', () => {
    const line = flatten(render().tree.root.findAllByType('View' as never)[0]?.props.style)

    expect(line.minHeight).toBe(sizes.touchTarget.comfortable)
    expect(line.flexWrap).toBe('wrap')
    expect(line.paddingHorizontal).toBe(spacing[5])
  })

  it('Given a screen reader, should announce it politely', () => {
    expect(render().tree.root.findAllByType('View' as never)[0]?.props.accessibilityLiveRegion).toBe(
      'polite',
    )
  })

  it('Given the way back is pressed, should hand it straight on', () => {
    const { tree, onRestore } = render()

    tree.root.findByType('QuietAction' as never).props.onPress()

    expect(onRestore).toHaveBeenCalledTimes(1)
  })

  it('Given the design’s hold, should be exactly six seconds', () => {
    expect(duration.essayDeclineHold).toBe(6000)
  })

  it('Given no screen reader, should hold six seconds after the sheet has finished closing', async () => {
    const { onExpire } = render()
    await settle()

    await act(async () => {
      vi.advanceTimersByTime(SHEET_CLOSED_MS + duration.essayDeclineHold - 1)
    })
    expect(onExpire).not.toHaveBeenCalled()

    await act(async () => {
      vi.advanceTimersByTime(1)
    })
    expect(onExpire).toHaveBeenCalledTimes(1)
  })

  it('Given reduced motion, should start the six seconds when the faster close is done', async () => {
    env.reduceMotion = true
    const { onExpire } = render()
    await settle()

    await act(async () => {
      vi.advanceTimersByTime(duration.normal + duration.essayDeclineHold)
    })

    expect(onExpire).toHaveBeenCalledTimes(1)
  })

  it('Given a screen reader, should hold until the reader leaves and move focus to the way back', async () => {
    env.screenReader = true
    const { tree, onExpire } = render()
    await settle()

    await act(async () => {
      vi.advanceTimersByTime(SHEET_CLOSED_MS)
    })
    await act(async () => {
      vi.advanceTimersByTime(10 * 60 * 1000)
    })

    expect(env.focused).toEqual([7])
    expect(onExpire).not.toHaveBeenCalled()
    act(() => tree.unmount())
  })

  it('Given the reader leaves You, should end the hold without expiring anything later', async () => {
    const { tree, onExpire } = render()
    await settle()

    act(() => tree.unmount())
    await act(async () => {
      vi.advanceTimersByTime(60_000)
    })

    expect(onExpire).not.toHaveBeenCalled()
  })
})

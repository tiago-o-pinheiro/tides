import { describe, expect, it, vi } from 'vitest'
import { createElement, type ReactNode } from 'react'
import TestRenderer, { act } from 'react-test-renderer'
import { sizes, spacing, typography } from '@tides/styleguide'

vi.mock('react-native', () => ({
  View: (props: Record<string, unknown>) => createElement('View', props, (props as { children?: ReactNode }).children),
  StyleSheet: { create: (styles: unknown) => styles },
  Platform: { OS: 'ios' },
}))
vi.mock('react-native-safe-area-context', () => ({ useSafeAreaInsets: () => ({ top: 59, bottom: 34 }) }))
vi.mock('react-native-reanimated', () => ({ Easing: { bezier: () => (progress: number) => progress } }))
vi.mock('@tides/ui', () => ({
  Skeleton: (props: Record<string, unknown>) => createElement('Skeleton', props, (props as { children?: ReactNode }).children),
  SkeletonLine: (props: Record<string, unknown>) => createElement('SkeletonLine', props),
  SkeletonText: (props: Record<string, unknown>) => createElement('SkeletonText', props),
}))
vi.mock('../../../../../common/hooks/use-capped-line-height', () => ({
  useCappedLineHeight: (lineHeight: number) => lineHeight,
}))
vi.mock('../../../../language', () => ({ useTranslate: () => (key: string) => key }))
vi.mock('../../page-back-pill', () => ({ PageBackPill: (props: Record<string, unknown>) => createElement('PageBackPill', props) }))
vi.mock('../../page-chrome-row', () => ({
  PageChromeRow: (props: Record<string, unknown>) =>
    createElement('PageChromeRow', props, (props as { children?: ReactNode }).children),
}))

import { DreamPageSkeleton } from './dream-page-skeleton'

const render = () => {
  const onBack = vi.fn()
  let tree!: TestRenderer.ReactTestRenderer
  act(() => {
    tree = TestRenderer.create(createElement(DreamPageSkeleton, { backLabel: 'Diario', onBack }))
  })
  return { root: tree.root, onBack }
}

describe('[DreamPageSkeleton]', () => {
  it('Given a dream is loading, should keep a live pill with the label', () => {
    const { root, onBack } = render()
    const pill = root.findByType('PageBackPill' as never)

    expect(pill.props.label).toBe('Diario')
    act(() => pill.props.onPress())
    expect(onBack).toHaveBeenCalledTimes(1)
  })

  it('Given a dream is loading, should be one labelled group with the date, title, word and five text lines', () => {
    const { root } = render()

    expect(root.findAllByType('Skeleton' as never)).toHaveLength(1)
    expect(root.findByType('Skeleton' as never).props.accessibilityLabel).toBe('dream.loading')
    expect(root.findAllByType('SkeletonLine' as never).map((node) => node.props)).toEqual([
      { lineHeight: typography.eyebrowDate.lineHeight, width: sizes.skeleton.dateWidth },
      { lineHeight: typography.title2.lineHeight, width: sizes.skeleton.titleWidth },
      { lineHeight: typography.journeyMoodWord.lineHeight, width: sizes.skeleton.moodWidth },
    ])
    expect(root.findByType('SkeletonText' as never).props).toEqual({
      lines: sizes.skeleton.dreamLines,
      lineHeight: typography.reading.lineHeight,
    })
  })

  it('Given a dream is loading, should start the shapes where the real page starts, below the pill', () => {
    const { root } = render()
    const content = root.findAllByType('View' as never).find((node) => [node.props.style].flat(Infinity).some((entry) => entry?.paddingTop !== undefined))

    expect([content?.props.style].flat(Infinity).find((entry) => entry?.paddingTop !== undefined).paddingTop).toBe(59 + sizes.composer.topBar + spacing[4])
  })
})

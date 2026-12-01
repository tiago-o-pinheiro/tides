import { beforeEach, describe, expect, it, vi } from 'vitest'
import { createElement, type ReactNode } from 'react'
import TestRenderer, { act } from 'react-test-renderer'
import { sizes, typography } from '@tides/styleguide'

const mocks = vi.hoisted(() => ({ aiOn: true }))

vi.mock('react-native', () => ({
  View: (props: Record<string, unknown>) => createElement('View', props, (props as { children?: ReactNode }).children),
  StyleSheet: { create: (styles: unknown) => styles },
  Platform: { OS: 'ios' },
  useWindowDimensions: () => ({ width: 390, fontScale: 1 }),
}))
vi.mock('react-native-reanimated', () => ({ Easing: { bezier: () => (progress: number) => progress } }))
vi.mock('@tides/ui', () => {
  const group = (name: string) => (props: Record<string, unknown>) =>
    createElement(name, props, (props as { children?: ReactNode }).children)
  return {
    Plate: group('Plate'),
    SectionHeader: (props: Record<string, unknown>) => createElement('SectionHeader', props),
    Skeleton: group('Skeleton'),
    SkeletonBlock: (props: Record<string, unknown>) => createElement('SkeletonBlock', props),
    SkeletonLine: (props: Record<string, unknown>) => createElement('SkeletonLine', props),
    SkeletonText: (props: Record<string, unknown>) => createElement('SkeletonText', props),
  }
})
vi.mock('@tides/ui/theme', () => ({ useTheme: () => ({ scheme: 'dark' }) }))
vi.mock('../../../../../common/hooks/use-capped-line-height', () => ({
  useCappedLineHeight: (lineHeight: number) => lineHeight,
}))
vi.mock('../../../../../core/services/auth', () => ({ useAuth: () => ({ user: { aiReflectionsEnabled: mocks.aiOn } }) }))
vi.mock('../../../../language', () => ({ useTranslate: () => (key: string) => key }))
vi.mock('../../page-back-pill', () => ({ PageBackPill: (props: Record<string, unknown>) => createElement('PageBackPill', props) }))
vi.mock('../../page-chrome-row', () => ({
  PageChromeRow: (props: Record<string, unknown>) =>
    createElement('PageChromeRow', props, (props as { children?: ReactNode }).children),
}))
vi.mock('../../tides-signature', () => ({
  TidesSignature: (props: Record<string, unknown>) => createElement('TidesSignature', props),
}))

import { DayPageSkeleton } from './day-page-skeleton'

const render = () => {
  const onBack = vi.fn()
  let tree!: TestRenderer.ReactTestRenderer
  act(() => {
    tree = TestRenderer.create(createElement(DayPageSkeleton, { backLabel: 'Diario', onBack }))
  })
  return { root: tree.root, onBack }
}

const all = (root: TestRenderer.ReactTestInstance, type: string) => root.findAllByType(type as never)

describe('[DayPageSkeleton]', () => {
  beforeEach(() => {
    mocks.aiOn = true
  })

  it('Given the page is loading, should draw the cover block at the real cover height with the scheme fade', () => {
    const { root } = render()

    expect(all(root, 'SkeletonBlock')[0]!.props).toEqual({
      height: 390 * sizes.cellImage.coverAspect,
      fadeShare: sizes.cellImage.fadeShare.dark,
    })
  })

  it('Given the page is loading, should keep a live back pill with the page label first in order and on the cover', () => {
    const { root, onBack } = render()
    const first = root.findAll((node) => ['PageChromeRow', 'View'].includes(String(node.type)))[1]!

    expect(String(first.type)).toBe('PageChromeRow')
    expect(all(root, 'PageBackPill')[0]!.props).toMatchObject({ label: 'Diario', onImage: true })
    act(() => all(root, 'PageBackPill')[0]!.props.onPress())
    expect(onBack).toHaveBeenCalledTimes(1)
  })

  it('Given the page is loading, should be one busy progressbar for screen readers', () => {
    const { root } = render()
    const bar = root.findAll((node) => node.props.accessibilityRole === 'progressbar')[0]!

    expect(bar.props).toMatchObject({ accessible: true, accessibilityLabel: 'day.loading', accessibilityState: { busy: true } })
  })

  it('Given the page is loading, should draw the date, title, entry and reading shapes on the real line heights', () => {
    const { root } = render()
    const lines = all(root, 'SkeletonLine').map((node) => node.props)

    expect(lines).toEqual([
      { lineHeight: typography.eyebrow.lineHeight, width: sizes.skeleton.dateWidth },
      { lineHeight: typography.title2.lineHeight, width: sizes.skeleton.titleWidth },
      { lineHeight: typography.dayMoodWord.lineHeight, width: sizes.skeleton.moodWidth },
    ])
    expect(all(root, 'SkeletonText').map((node) => node.props)).toEqual([
      { lines: sizes.skeleton.pageLines, lineHeight: typography.reading.lineHeight },
      { lines: sizes.skeleton.pageLines, lineHeight: typography.voice.lineHeight },
    ])
  })

  it('Given the page is loading, should keep the real headers, the real plates and the signature breathing with no wait line', () => {
    const { root } = render()

    expect(all(root, 'SectionHeader').map((node) => node.props.title)).toEqual(['day.text.title', 'day.reading.title'])
    expect(all(root, 'Plate').map((node) => node.props.variant)).toEqual([undefined, 'raised'])
    expect(all(root, 'TidesSignature')[0]!.props.breathing).toBe(true)
  })

  it('Given readings are off, should draw no title line and no reading group', () => {
    mocks.aiOn = false
    const { root } = render()

    expect(all(root, 'SkeletonLine').map((node) => node.props.lineHeight)).toEqual([
      typography.eyebrow.lineHeight,
      typography.dayMoodWord.lineHeight,
    ])
    expect(all(root, 'SectionHeader')).toHaveLength(1)
    expect(all(root, 'TidesSignature')).toHaveLength(0)
  })

  it('Given the skeleton, should never scroll', () => {
    const { root } = render()

    expect(all(root, 'ScrollView')).toHaveLength(0)
  })
})

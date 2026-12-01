import { describe, expect, it, vi } from 'vitest'
import { createElement } from 'react'
import TestRenderer, { act } from 'react-test-renderer'
import { palettes } from '@tides/styleguide'

vi.mock('react-native', () => {
  const primitive = (name: string) => (props: Record<string, unknown>) =>
    createElement(name, props, (props as { children?: unknown }).children as never)
  return { View: primitive('View'), Text: primitive('Text'), Platform: { OS: 'ios' }, StyleSheet: { create: <T,>(styles: T) => styles } }
})
vi.mock('react-native-reanimated', () => ({ Easing: { bezier: () => (progress: number) => progress } }))
vi.mock('@tides/ui', () => ({  Button: (props: Record<string, unknown>) => createElement('Button', props),
 Plate: (props: Record<string, unknown>) => createElement('Plate', props, props.children as never) }))
vi.mock('@tides/ui/theme', () => ({
  useTheme: () => ({ colors: palettes.dark, scheme: 'dark' }),
  byScheme: <T,>(build: (colors: unknown) => T) => () => build(palettes.dark),
}))
vi.mock('../../../../../../common/hooks/use-capped-line-height', () => ({ useCappedLineHeight: (lineHeight: number) => lineHeight }))
vi.mock('../../../../../language', () => ({ useTranslate: () => (key: string) => key }))
vi.mock('react-native-safe-area-context', () => ({ useSafeAreaInsets: () => ({ top: 59, bottom: 34 }) }))
vi.mock('../../../page-back-pill', () => ({ PageBackPill: (props: Record<string, unknown>) => createElement('PageBackPill', props) }))
vi.mock('../../../page-chrome-row', () => ({
  PageChromeRow: (props: Record<string, unknown>) => createElement('PageChromeRow', props, (props as { children?: never }).children),
}))

import { DayLoadFailed } from './day-load-failed'

describe('[DayLoadFailed]', () => {
  it('Given a failed load, should say so softly and offer a compact secondary Try again that retries', () => {
    const onRetry = vi.fn()
    let tree!: TestRenderer.ReactTestRenderer
    act(() => { tree = TestRenderer.create(createElement(DayLoadFailed, { backLabel: 'Ecos', onBack: vi.fn(), onRetry })) })
    const button = tree.root.findByType('Button' as never)

    expect(tree.root.findByType('Text' as never).props.children).toBe('day.load.failed')
    expect(button.props).toMatchObject({ size: 'compact', variant: 'secondary', label: 'echoes.retry' })
    act(() => button.props.onPress())
    expect(onRetry).toHaveBeenCalledTimes(1)
  })

  it('Given the page label, should float a pill with it that leads back', () => {
    const onBack = vi.fn()
    let tree!: TestRenderer.ReactTestRenderer
    act(() => { tree = TestRenderer.create(createElement(DayLoadFailed, { backLabel: 'Ecos', onBack, onRetry: vi.fn() })) })
    const pill = tree.root.findByType('PageBackPill' as never)

    expect(pill.props.label).toBe('Ecos')
    act(() => pill.props.onPress())
    expect(onBack).toHaveBeenCalledTimes(1)
  })
})

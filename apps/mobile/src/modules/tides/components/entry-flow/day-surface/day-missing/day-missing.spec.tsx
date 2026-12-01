import { describe, expect, it, vi } from 'vitest'
import { createElement } from 'react'
import TestRenderer, { act } from 'react-test-renderer'
import { palettes, spacing } from '@tides/styleguide'

vi.mock('react-native', () => {
  const primitive = (name: string) => (props: Record<string, unknown>) =>
    createElement(name, props, (props as { children?: unknown }).children as never)
  return {
    View: primitive('View'),
    Text: primitive('Text'),
    Platform: { OS: 'ios' },
    StyleSheet: { create: <T,>(styles: T) => styles },
  }
})
vi.mock('react-native-reanimated', () => ({ Easing: { bezier: () => (progress: number) => progress } }))
vi.mock('@tides/ui', () => ({
  Button: (props: Record<string, unknown>) => createElement('Button', props),
  Plate: (props: Record<string, unknown>) => createElement('Plate', props, props.children as never),
}))
vi.mock('@tides/ui/theme', () => ({
  useTheme: () => ({ colors: palettes.dark, scheme: 'dark' }),
  byScheme: <T,>(build: (colors: unknown) => T) => () => build(palettes.dark),
}))
vi.mock('../../../../../../common/hooks/use-capped-line-height', () => ({
  useCappedLineHeight: (lineHeight: number) => lineHeight,
}))
vi.mock('../../../../../language', () => ({ useTranslate: () => (key: string) => key }))
vi.mock('react-native-safe-area-context', () => ({ useSafeAreaInsets: () => ({ top: 59, bottom: 34 }) }))
vi.mock('../../../page-back-pill', () => ({ PageBackPill: (props: Record<string, unknown>) => createElement('PageBackPill', props) }))
vi.mock('../../../page-chrome-row', () => ({
  PageChromeRow: (props: Record<string, unknown>) => createElement('PageChromeRow', props, (props as { children?: never }).children),
}))

import { DayMissing } from './day-missing'

const render = (onBack = vi.fn(), backLabel = 'Diario') => {
  let renderer!: TestRenderer.ReactTestRenderer
  act(() => {
    renderer = TestRenderer.create(createElement(DayMissing, { backLabel, onBack }))
  })
  return renderer.root
}

describe('[DayMissing]', () => {
  it('Given the label the page would have had, should float a pill with it and seat the plate below it', () => {
    const root = render(vi.fn(), 'Hoy')
    const body = root.findAllByType('View' as never).find((node) => [node.props.style].flat(Infinity).some((entry) => entry?.paddingTop === 59 + 44 + spacing[6]))

    expect(root.findByType('PageBackPill' as never).props.label).toBe('Hoy')
    expect(root.findAllByType('PageChromeRow' as never)[0]!.findAllByType('PageBackPill' as never)).toHaveLength(1)
    expect(body).toBeDefined()
  })

  it('Given a day that is gone, should say so softly inside a plate under the floating pill', () => {
    const root = render()

    expect(root.findByType('PageBackPill' as never).props.label).toBe('Diario')
    expect(root.findByType('Plate' as never).findByType('Text' as never).props.children).toBe('day.echo.gone')
  })

  it('Given the back button and the pill, should both lead back', () => {
    const onBack = vi.fn()
    const root = render(onBack)
    const button = root.findByType('Button' as never)

    expect(button.props).toMatchObject({ size: 'compact', variant: 'secondary', label: 'theme.page.back' })
    act(() => button.props.onPress())
    act(() => root.findByType('PageBackPill' as never).props.onPress())
    expect(onBack).toHaveBeenCalledTimes(2)
  })
})

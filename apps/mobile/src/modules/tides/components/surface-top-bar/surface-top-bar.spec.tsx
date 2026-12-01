import { describe, expect, it, vi } from 'vitest'
import { createElement } from 'react'
import TestRenderer, { act } from 'react-test-renderer'
import { sizes } from '@tides/styleguide'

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
vi.mock('react-native-reanimated', () => ({ Easing: { bezier: () => (progress: number) => progress } }))
vi.mock('react-native-safe-area-context', () => ({ useSafeAreaInsets: () => ({ top: 56, bottom: 34 }) }))
vi.mock('@tides/ui', () => ({
  QuietAction: (props: Record<string, unknown>) => createElement('QuietAction', props),
  IconButton: (props: Record<string, unknown>) => createElement('IconButton', props),
}))
vi.mock('@tides/ui/theme', async () => {
  const { palettes } = await vi.importActual<typeof import('@tides/styleguide')>('@tides/styleguide')
  return {
    useTheme: () => ({ colors: palettes.dark, scheme: 'dark' }),
    byScheme: <T,>(build: (colors: unknown) => T) => () => build(palettes.dark),
  }
})

import { SurfaceTopBar } from './surface-top-bar'

const render = (props: Partial<Parameters<typeof SurfaceTopBar>[0]> = {}) => {
  let renderer!: TestRenderer.ReactTestRenderer
  act(() => {
    renderer = TestRenderer.create(
      createElement(SurfaceTopBar, { label: 'Cerrar', onPress: () => {}, ...props }),
    )
  })
  return renderer.root
}

describe('[SurfaceTopBar]', () => {
  it('Given a page, should offer its one way out as a quiet word in the secondary ink, never sage', () => {
    const action = render().findByType('QuietAction' as never)
    expect(action.props.label).toBe('Cerrar')
    expect(action.props.tone).toBe('secondary')
  })

  it('Given the composer, should carry the date at the far edge', () => {
    expect(render({ trailing: 'Jue · 15 Oct' }).findByType('Text' as never).props.children).toBe('Jue · 15 Oct')
  })

  it('Given the trailing date, should hold it at the fixed ceiling with figures of one width', () => {
    const date = render({ trailing: 'Jue · 15 Oct' }).findByType('Text' as never)

    expect(date.props.maxFontSizeMultiplier).toBe(sizes.fontScaleCeiling.fixed)
    expect(date.props.style.fontVariant).toEqual(['tabular-nums'])
  })

  it('Given no trailing date, should hold the action alone', () => {
    expect(render().findAllByType('Text' as never)).toHaveLength(0)
  })

  it('Given a save in flight, should hold the action still', () => {
    expect(render({ disabled: true }).findByType('QuietAction' as never).props.disabled).toBe(true)
  })

  it('Given the retired glyph and image forms, should draw no icon button at all', () => {
    expect(render().findAllByType('IconButton' as never)).toHaveLength(0)
  })
})

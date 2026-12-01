import { describe, expect, it, vi } from 'vitest'
import { createElement, type ReactNode } from 'react'
import TestRenderer, { act } from 'react-test-renderer'

vi.stubGlobal('__DEV__', false)

const mockPrimitive = (name: string) => (props: Record<string, unknown>) =>
  createElement(name, props, (props as { children?: ReactNode }).children)

vi.mock('react-native', () => ({
  Image: mockPrimitive('Image'),
  StatusBar: mockPrimitive('StatusBar'),
  View: mockPrimitive('View'),
  StyleSheet: { create: (styles: unknown) => styles },
  useWindowDimensions: () => ({ width: 390, height: 844 }),
}))

vi.mock('@tides/ui/theme', async () => {
  const { colors } = await vi.importActual<typeof import('@tides/styleguide')>('@tides/styleguide')
  return { useTheme: () => ({ colors }) }
})

vi.mock('react-native-reanimated', () => {
  const entering = { duration: () => entering, easing: () => entering }
  return {
    default: { View: mockPrimitive('AnimatedView') },
    FadeIn: entering,
    Easing: { bezier: () => (t: number) => t },
  }
})

vi.mock('react-native-safe-area-context', () => ({
  useSafeAreaInsets: () => ({ top: 47, bottom: 34, left: 0, right: 0 }),
}))

vi.mock('../../../../common/hooks/use-reduce-motion', () => ({
  useReduceMotion: () => false,
}))

vi.mock('../../../../common/lib/image-cell', () => ({
  PORTRAIT_SOURCES: { dia: 'dia.webp', tarde: 'tarde.webp', noche: 'noche.webp' },
  barStyleOverBand: (band: string) => (band === 'noche' ? 'light-content' : 'dark-content'),
}))

const render = async (band: 'dia' | 'tarde' | 'noche', offset?: number, panelTop?: number) => {
  const { EntryPortrait } = await import('./entry-portrait')
  let tree: TestRenderer.ReactTestRenderer | null = null
  await act(async () => {
    tree = TestRenderer.create(createElement(EntryPortrait, { band, ...(offset === undefined ? {} : { offset }), ...(panelTop === undefined ? {} : { panelTop }) }))
  })
  return (tree as unknown as TestRenderer.ReactTestRenderer).root
}

describe('[EntryPortrait]', () => {
  it('Given the day band, should bleed the 2:3 portrait from y = 0 under the status bar', async () => {
    const root = await render('dia')
    const image = root.findByType('Image' as unknown as React.ComponentType)
    const frame = root.findByType('AnimatedView' as unknown as React.ComponentType)

    expect(image.props.source).toBe('dia.webp')
    expect(image.props.resizeMode).toBe('cover')
    expect(image.props.style).toEqual({ width: 390, height: 585 + 47 })
    expect(frame.props.style).toContainEqual({ width: 390, height: 585 + 47, top: 0 })
  })

  it('Given the night band, should light the status bar over the dark sky', async () => {
    const root = await render('noche')

    expect(root.findByType('StatusBar' as unknown as React.ComponentType).props.barStyle).toBe(
      'light-content',
    )
  })

  it('Given a bright band, should darken the status bar', async () => {
    const root = await render('tarde')

    expect(root.findByType('StatusBar' as unknown as React.ComponentType).props.barStyle).toBe(
      'dark-content',
    )
  })

  it('Given it is only decoration, should hide itself from assistive tech and touches', async () => {
    const root = await render('dia', 300)
    const frame = root.findByType('AnimatedView' as unknown as React.ComponentType)

    expect(frame.props.accessibilityElementsHidden).toBe(true)
    expect(frame.props.importantForAccessibility).toBe('no-hide-descendants')
    expect(frame.props.pointerEvents).toBe('none')
    expect(frame.props.style).toContainEqual({ width: 390, height: 632, top: 300 })
  })

  it('Given each band, should paint an unanimated sky ground in its top-row colour behind the image', async () => {
    const dia = (await render('dia')).findByType('View' as unknown as React.ComponentType)
    const noche = (await render('noche')).findByType('View' as unknown as React.ComponentType)

    expect(dia.props.style).toContainEqual({
      width: 390,
      height: (585 + 47) * 0.46,
      top: 0,
      backgroundColor: '#BEC4C9',
    })
    expect(noche.props.style).toContainEqual(expect.objectContaining({ backgroundColor: '#091117' }))
  })

  it('Given the portrait moved down, should grow the sky by the offset', async () => {
    const sky = (await render('tarde', 31)).findByType('View' as unknown as React.ComponentType)

    expect(sky.props.style).toContainEqual(
      expect.objectContaining({ height: 31 + (585 + 47) * 0.46, backgroundColor: '#A0988D' }),
    )
  })

  it('Given a tall screen, should floor the portrait at the panel corners', async () => {
    const root = await render('dia', 0, 900)
    const frame = root.findByType('AnimatedView' as unknown as React.ComponentType)

    expect(frame.props.style).toContainEqual({ width: 390, height: 900 + 28, top: 0 })
  })
})

import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { createElement, type ReactNode } from 'react'
import TestRenderer, { act } from 'react-test-renderer'

vi.stubGlobal('__DEV__', false)

const mocks = vi.hoisted(() => ({
  band: 'dia' as 'dia' | 'tarde' | 'noche',
  windowHeight: 844,
}))

const mockPrimitive = (name: string) => (props: Record<string, unknown>) =>
  createElement(name, props, (props as { children?: ReactNode }).children)

vi.mock('react-native', () => ({
  View: mockPrimitive('View'),
  Text: mockPrimitive('Text'),
  StyleSheet: { create: (styles: unknown) => styles },
  useWindowDimensions: () => ({ width: 390, height: mocks.windowHeight }),
}))

vi.mock('react-native-reanimated', () => ({
  Easing: { bezier: () => (t: number) => t },
}))

vi.mock('react-native-safe-area-context', () => ({
  useSafeAreaInsets: () => ({ top: 47, bottom: 34, left: 0, right: 0 }),
}))

vi.mock('@tides/ui/theme', () => ({
  useTheme: () => ({ colors: { background: { base: 'canvas' } } }),
}))

vi.mock('../../../common/hooks/use-capped-line-height', () => ({
  useCappedLineHeight: (lineHeight: number) => lineHeight,
}))

vi.mock('../../../common/hooks/use-now-band', () => ({
  useNowBand: () => mocks.band,
}))

vi.mock('../../language', () => ({
  useTranslate: () => (id: string) => id,
}))

vi.mock('../components', () => ({
  SignInFooter: (props: Record<string, unknown>) => createElement('SignInFooter', props),
}))

vi.mock('../components/entry-portrait', async () => {
  const actual = await vi.importActual<typeof import('../components/entry-portrait/signin-ink')>(
    '../components/entry-portrait/signin-ink',
  )
  const offset = await vi.importActual<typeof import('../components/entry-portrait/portrait-offset')>(
    '../components/entry-portrait/portrait-offset',
  )
  const scale = await vi.importActual<typeof import('../components/entry-portrait/signin-font-scale')>(
    '../components/entry-portrait/signin-font-scale',
  )
  return {
    signinFontScaleCeiling: scale.signinFontScaleCeiling,
    EntryPortrait: (props: Record<string, unknown>) => createElement('EntryPortrait', props),
    entryPortraitHeight: (width: number, topInset: number) => width * 1.5 + topInset,
    portraitOffset: offset.portraitOffset,
    signinInkForBand: actual.signinInkForBand,
  }
})

const renderView = async (props: Record<string, unknown> = {}) => {
  vi.resetModules()
  const { GoogleSignInView } = await import('./GoogleSignIn.view')
  let tree: TestRenderer.ReactTestRenderer | null = null
  await act(async () => {
    tree = TestRenderer.create(createElement(GoogleSignInView, props))
  })
  return (tree as unknown as TestRenderer.ReactTestRenderer).root
}

const texts = (root: TestRenderer.ReactTestInstance) =>
  root.findAllByType('Text' as unknown as React.ComponentType)

describe('[GoogleSignInView]', () => {
  beforeEach(() => {
    mocks.band = 'dia'
    mocks.windowHeight = 844
  })

  it('Given the day band, should show the brand, the promise and the sub in the dark warm ink', async () => {
    const root = await renderView()
    const lines = texts(root)

    expect(lines).toHaveLength(3)
    expect(lines.map((line) => line.props.children)).toEqual([
      'Tides',
      'signin.promise.title',
      'signin.promise.sub',
    ])
    for (const line of lines) {
      expect(JSON.stringify(line.props.style)).toContain('#332C24')
      expect(line.props.maxFontSizeMultiplier).toBe(1.3)
    }
  })

  it('Given the night band, should ink the text in cream and the sub at the secondary level', async () => {
    mocks.band = 'noche'

    const root = await renderView()
    const lines = texts(root)

    expect(JSON.stringify(lines[0]!.props.style)).toContain('#ece8df')
    expect(JSON.stringify(lines[2]!.props.style)).toContain('rgba(236,232,223,0.74)')
  })

  it('Given the band, should hand it to the portrait that bleeds from y = 0', async () => {
    mocks.band = 'tarde'

    const root = await renderView()
    const portrait = root.findByType('EntryPortrait' as unknown as React.ComponentType)

    expect(portrait.props.band).toBe('tarde')
    expect(portrait.props.offset).toBe(0)
  })

  it('Given the text grows past the sky at 200 percent, should push the portrait below the sub', async () => {
    const root = await renderView()
    const column = root
      .findAllByType('View' as unknown as React.ComponentType)
      .find((node) => node.props.onLayout !== undefined)!

    act(() => {
      ;(column.props.onLayout as (event: unknown) => void)({
        nativeEvent: { layout: { y: 0, height: 420 } },
      })
    })

    expect(
      root.findByType('EntryPortrait' as unknown as React.ComponentType).props.offset,
    ).toBe(420 + 24 - 632 * 0.46)
  })

  it('Given a short screen, should hold the text to the compact ceiling', async () => {
    mocks.windowHeight = 667

    const root = await renderView()

    for (const line of texts(root)) {
      expect(line.props.maxFontSizeMultiplier).toBe(1.15)
    }
  })

  it('Given the email door, should pass it to the panel', async () => {
    const onEmail = vi.fn()

    const root = await renderView({ onEmail })

    expect(root.findByType('SignInFooter' as unknown as React.ComponentType).props.onEmail).toBe(
      onEmail,
    )
  })

  it('Given the screen never scrolls, should hold no scroll container in its source', () => {
    const source = readFileSync(join(__dirname, 'GoogleSignIn.view.tsx'), 'utf8')

    expect(source).not.toMatch(/ScrollView|FlatList/)
  })
})

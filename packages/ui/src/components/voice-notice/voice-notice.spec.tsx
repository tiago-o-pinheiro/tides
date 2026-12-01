import { beforeEach, describe, expect, it, vi } from 'vitest'
import { createElement } from 'react'
import TestRenderer, { act } from 'react-test-renderer'

const mocks = vi.hoisted(() => ({ fontScale: 1 }))

vi.mock('react-native', () => {
  const primitive = (name: string) => (props: Record<string, unknown>) =>
    createElement(name, props, (props as { children?: unknown }).children as never)
  return {
    View: primitive('View'),
    Text: primitive('Text'),
    StyleSheet: { create: (styles: unknown) => styles },
    useWindowDimensions: () => ({ fontScale: mocks.fontScale }),
  }
})
vi.mock('react-native-reanimated', () => ({ Easing: { bezier: () => (progress: number) => progress } }))
vi.mock('../chrome-glyph', () => ({ ChromeGlyph: (props: Record<string, unknown>) => createElement('ChromeGlyph', props) }))

import { ThemeProvider } from '../../theme'
import { VoiceNotice } from './index'

const render = (props: Parameters<typeof VoiceNotice>[0]) => {
  let renderer: TestRenderer.ReactTestRenderer
  act(() => {
    renderer = TestRenderer.create(createElement(ThemeProvider, { scheme: 'dark', children: createElement(VoiceNotice, props) }))
  })
  return renderer!.root
}

const actionsRow = (root: TestRenderer.ReactTestInstance) =>
  root.findAll((node) => (node.type as unknown) === 'View' && Array.isArray(node.props.style) && node.props.style.length === 2)[0]

describe('[VoiceNotice]', () => {
  beforeEach(() => {
    mocks.fontScale = 1
  })

  it('Given a title and body, should clamp them to two and three lines at the 1.3 ceiling', () => {
    const [title, body] = render({ title: 'T', body: 'B' }).findAllByType('Text' as never)

    expect([title?.props.numberOfLines, body?.props.numberOfLines]).toEqual([2, 3])
    expect([title?.props.maxFontSizeMultiplier, body?.props.maxFontSizeMultiplier]).toEqual([1.3, 1.3])
  })

  it('Given the denied glyph, should draw the muted mic', () => {
    expect(render({ title: 'T', glyph: 'mic-off' }).findByType('ChromeGlyph' as never).props.name).toBe('mic-off')
  })

  it('Given no actions, should draw no action row', () => {
    expect(actionsRow(render({ title: 'T' }))).toBeUndefined()
  })

  it('Given actions at the normal scale, should lay them out in a wrapping row', () => {
    const row = actionsRow(render({ title: 'T', children: createElement('A') }))
    expect(row?.props.style[1]).toBeNull()
  })

  it('Given font scale above 1.15, should stack the actions in a column', () => {
    mocks.fontScale = 1.3
    const row = actionsRow(render({ title: 'T', children: createElement('A') }))
    expect(row?.props.style[1]).toEqual({ flexDirection: 'column' })
  })
})

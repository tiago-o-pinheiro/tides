import { readdirSync, readFileSync } from 'node:fs'
import { join } from 'node:path'
import { describe, expect, it, vi } from 'vitest'
import { createElement, type ComponentType, type ReactNode } from 'react'
import TestRenderer, { act } from 'react-test-renderer'
import type { AuthSheetLineFade } from '../auth-sheet/auth-sheet.types'

vi.stubGlobal('__DEV__', false)

const mockPrimitive = (name: string) => (props: Record<string, unknown>) =>
  createElement(name, props, (props as { children?: ReactNode }).children)

vi.mock('react-native', () => ({
  Text: mockPrimitive('Text'),
  View: mockPrimitive('View'),
  Platform: { OS: 'android' },
  StyleSheet: { create: (styles: unknown) => styles },
}))

vi.mock('react-native-reanimated', () => ({
  Easing: { bezier: () => (t: number) => t },
}))

vi.mock('@tides/ui', () => ({
  ChromeGlyph: mockPrimitive('ChromeGlyph'),
}))

vi.mock('@tides/ui/theme', () => ({
  useTheme: () => ({
    scheme: 'dark',
    colors: { sage: { emph: 'sage-emph' }, text: { secondary: 'secondary' } },
  }),
  byScheme: () => () => ({}),
}))

vi.mock('../../../language', () => ({
  useTranslate: () => (id: string) => id,
}))

vi.mock('../auth-sheet', () => ({
  AuthSheet: mockPrimitive('AuthSheet'),
}))

vi.mock('./fading-block', () => ({
  FadingBlock: mockPrimitive('FadingBlock'),
}))

vi.mock('../../../../common/components/popup-scaffold/fading-line', () => ({
  FadingLine: mockPrimitive('FadingLine'),
}))

const noopLayout = () => () => {}

const lineFade = (fadesPerLine: boolean): AuthSheetLineFade => ({
  fadesPerLine,
  lines: [
    { blockId: 'signin.why.what.title:body', text: 'first line', top: 4, height: 22 },
  ],
  geometry: {} as AuthSheetLineFade['geometry'],
  bandLineHeight: 22,
  handleBlockLayout: noopLayout,
  handleTextLayout: noopLayout,
})

const renderSheet = async (onClose: () => void) => {
  const { WhySignInSheet } = await import('./why-sign-in-sheet')
  let tree: TestRenderer.ReactTestRenderer | null = null
  await act(async () => {
    tree = TestRenderer.create(createElement(WhySignInSheet, { visible: true, onClose }))
  })
  return (tree as unknown as TestRenderer.ReactTestRenderer).root
}

const renderBody = (
  root: TestRenderer.ReactTestInstance,
  fade: AuthSheetLineFade,
): TestRenderer.ReactTestInstance => {
  const sheet = root.findByType('AuthSheet' as unknown as ComponentType)
  let body: TestRenderer.ReactTestRenderer | null = null
  act(() => {
    body = TestRenderer.create(sheet.props.lineBody.render(fade))
  })
  return (body as unknown as TestRenderer.ReactTestRenderer).root
}

const typed = (name: string) => name as unknown as ComponentType

describe('[WhySignInSheet]', () => {
  it('Given it opens, should give the sheet the title, a close label and the first row body as the band block', async () => {
    const onClose = vi.fn()
    const root = await renderSheet(onClose)
    const sheet = root.findByType(typed('AuthSheet'))

    expect(sheet.props.title).toBe('signin.why.title')
    expect(sheet.props.closeA11yLabel).toBe('sheet.action.close')
    expect(sheet.props.onClose).toBe(onClose)
    expect(sheet.props.lineBody.bandBlockId).toBe('signin.why.what.title:body')
  })

  it('Given the body renders, should show six rows and one selectable note in the sage selection colour', async () => {
    const root = await renderSheet(vi.fn())
    const body = renderBody(root, lineFade(false))
    const note = body
      .findAllByType(typed('Text'))
      .filter((node) => node.props.selectable === true)

    expect(body.findAllByType(typed('ChromeGlyph'))).toHaveLength(6)
    expect(note).toHaveLength(1)
    expect(note[0]?.props.selectionColor).toBe('sage-emph')
    expect(note[0]?.props.children).toBe('signin.why.note')
  })

  it('Given the body fades per line, should draw one FadingLine per measured line and no copy button', async () => {
    const root = await renderSheet(vi.fn())
    const body = renderBody(root, lineFade(true))
    const lines = body.findAllByType(typed('FadingLine'))

    expect(lines).toHaveLength(1)
    expect(lines[0]?.props.text).toBe('first line')
    expect(lines[0]?.props.bandLineHeight).toBe(22)
    expect(body.findAllByProps({ accessibilityRole: 'button' })).toHaveLength(0)
  })

  it('Given the body fits, should draw no FadingLine', async () => {
    const root = await renderSheet(vi.fn())
    const body = renderBody(root, lineFade(false))

    expect(body.findAllByType(typed('FadingLine'))).toHaveLength(0)
  })

  it('Given the module, should never link out through mailto', () => {
    const walk = (dir: string): string[] =>
      readdirSync(dir, { withFileTypes: true }).flatMap((entry) =>
        entry.isDirectory()
          ? walk(join(dir, entry.name))
          : entry.name.endsWith('.spec.tsx') || entry.name.endsWith('.spec.ts')
            ? []
            : [join(dir, entry.name)],
      )
    const onboarding = join(__dirname, '..', '..')

    const offenders = walk(onboarding).filter((file) =>
      readFileSync(file, 'utf8').includes('mailto:'),
    )

    expect(offenders).toEqual([])
  })
})

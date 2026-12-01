import { readFileSync } from 'node:fs'
import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { describe, expect, it, vi } from 'vitest'
import { createElement, type ReactNode } from 'react'
import TestRenderer, { act } from 'react-test-renderer'
import { sizes } from '@tides/styleguide'

const { stub, theme } = vi.hoisted(() => ({
  stub: (name: string) => (props: Record<string, unknown>) =>
    createElement(name, props, (props as { children?: ReactNode }).children),
  theme: {
    ink: '#ffffff',
    inkSecondary: '#cccccc',
    inkTertiary: '#999999',
    hairline: '#333333',
    underlineRest: 'rgba(236,232,223,0.38)',
    placeholder: '#666666',
  },
}))

vi.mock('react-native', () => ({
  View: stub('View'),
  Text: stub('Text'),
  TextInput: stub('TextInput'),
  StyleSheet: { create: (styles: unknown) => styles },
}))

vi.mock('react-native-reanimated', () => ({
  default: { View: stub('Animated.View'), Text: stub('Animated.Text') },
  useSharedValue: (value: number) => ({ value }),
  useAnimatedStyle: () => ({}),
  withTiming: (value: number) => value,
  Easing: { bezier: () => (progress: number) => progress },
}))

vi.mock('../../hooks/use-note-reveal', () => ({
  useNoteReveal: () => ({ entering: undefined, exiting: undefined }),
}))

vi.mock('../../../modules/onboarding/components/onboarding.theme', () => ({
  useOnbTheme: () => theme,
}))

import { FormField } from './form-field'

const SECRET_FIELD = resolve(
  dirname(fileURLToPath(import.meta.url)),
  '../secret-field/secret-field.tsx',
)

const flatten = (style: unknown): Record<string, unknown> =>
  Array.isArray(style)
    ? Object.assign({}, ...style.filter(Boolean).map(flatten))
    : ((style ?? {}) as Record<string, unknown>)

const render = (props: Record<string, unknown> = {}) => {
  let tree: TestRenderer.ReactTestRenderer
  act(() => {
    tree = TestRenderer.create(
      createElement(FormField, {
        mode: 'dark' as const,
        value: '',
        onChangeText: vi.fn(),
        ...props,
      }),
    )
  })
  const root = () => tree!.root
  return {
    root,
    input: () => root().findByType('TextInput' as never),
    notes: () => root().findAllByType('Animated.Text' as never),
    rootStyle: () => flatten(root().findAllByType('View' as never)[0]!.props.style),
  }
}

describe('[FormField]', () => {
  it('Given a value and a note, should render both', () => {
    const view = render({ value: 'Mireia', hint: '74 characters left' })

    expect(view.input().props.value).toBe('Mireia')
    expect(view.notes().map((node) => node.props.children)).toEqual(['74 characters left'])
  })

  it('Given a change, should forward the new text via onChangeText', () => {
    const onChangeText = vi.fn()
    const view = render({ onChangeText })

    act(() => {
      ;(view.input().props.onChangeText as (next: string) => void)('Mireia')
    })

    expect(onChangeText).toHaveBeenCalledWith('Mireia')
  })

  it('Given a reading measure is not a control measure, should carry no maxWidth so the field reaches the column it lives in', () => {
    const style = render().rootStyle()

    expect(style.maxWidth).toBeUndefined()
    expect(style.width).toBe('100%')
    expect(style.alignSelf).toBe('stretch')
  })

  it('Given guidance rather than an error, should keep the note receded and silent to assistive tech', () => {
    const view = render({ hint: 'you.account.name.chars' })
    const wrapper = view
      .root()
      .findAllByType('View' as never)
      .find((node) => node.props.accessibilityLiveRegion !== undefined)!

    expect(flatten(view.notes()[0]!.props.style).color).toBe(theme.inkSecondary)
    expect(wrapper.props.accessibilityRole).toBeUndefined()
    expect(wrapper.props.accessibilityLiveRegion).toBe('none')
  })

  it('Given an announced note, should raise its ink and announce it — and still never recolour the rule', () => {
    const view = render({ hint: 'auth.email.error.email-invalid', announceHint: true })
    const wrapper = view
      .root()
      .findAllByType('View' as never)
      .find((node) => node.props.accessibilityLiveRegion !== undefined)!

    expect(flatten(view.notes()[0]!.props.style).color).toBe(theme.ink)
    expect(wrapper.props.accessibilityRole).toBe('alert')
    expect(wrapper.props.accessibilityLiveRegion).toBe('polite')

    const rule = view
      .root()
      .findAllByType('View' as never)
      .map((node) => flatten(node.props.style))
      .find((style) => style.height === sizes.field.ruleRest)!

    expect(rule.backgroundColor).toBe(theme.underlineRest)
  })

  it('Given a reader who scaled their type, should cap label and note from the field tokens rather than a literal', () => {
    const view = render({ label: 'auth.email.field.email.label', hint: 'a note' })
    const label = view
      .root()
      .findAllByType('Text' as never)
      .find((node) => node.props.children === 'auth.email.field.email.label')!

    expect(label.props.maxFontSizeMultiplier).toBe(sizes.field.fontScaleCeiling.label)
    expect(view.notes()[0]!.props.maxFontSizeMultiplier).toBe(sizes.field.fontScaleCeiling.note)
    expect(view.input().props.maxFontSizeMultiplier).toBe(sizes.field.fontScaleCeiling.input)
  })

  it('Given a field whose content has its own measure, should narrow the rule to it and leave the note at column width', () => {
    const view = render({
      label: 'auth.email.field.code.label',
      hint: 'auth.email.code.mismatch.last',
      measure: sizes.field.codeMeasure,
    })
    const views = view.root().findAllByType('View' as never)
    const measured = views
      .map((node) => flatten(node.props.style))
      .find((style) => style.maxWidth !== undefined)!
    const note = flatten(
      views.find((node) => node.props.accessibilityLiveRegion !== undefined)!.props.style,
    )

    expect(measured.maxWidth).toBe(sizes.field.codeMeasure)
    expect(measured.alignSelf).toBe('center')
    expect(note.maxWidth).toBeUndefined()
  })

  it('Given no measure, should leave the field spanning its column exactly as before', () => {
    const styles = render({ label: 'auth.email.field.email.label' })
      .root()
      .findAllByType('View' as never)
      .map((node) => flatten(node.props.style))

    expect(styles.find((style) => style.maxWidth !== undefined)).toBeUndefined()
  })

  it('Given a centred field, should centre its label and note over the rule rather than strand them left', () => {
    const view = render({
      align: 'center',
      label: 'auth.email.field.code.label',
      hint: 'auth.email.code.mismatch.last',
    })
    const labelRow = view
      .root()
      .findAllByType('View' as never)
      .map((node) => flatten(node.props.style))
      .find((style) => style.flexDirection === 'row')!

    expect(labelRow.justifyContent).toBe('center')
    expect(flatten(view.notes()[0]!.props.style).textAlign).toBe('center')
  })

  it('Given a label row carrying a trailing affordance, should keep the two ends apart rather than collide them', () => {
    const labelRow = render({
      align: 'center',
      label: 'auth.email.field.password.label',
      trailing: createElement('Reveal', {}),
    })
      .root()
      .findAllByType('View' as never)
      .map((node) => flatten(node.props.style))
      .find((style) => style.flexDirection === 'row')!

    expect(labelRow.justifyContent).toBe('space-between')
  })

  it('Given SecretField is the only field with a trailing affordance, should leave it on the left alignment the split row assumes', () => {
    const source = readFileSync(SECRET_FIELD, 'utf8')

    expect(source).toContain('trailing=')
    expect(source).not.toMatch(/\balign=/)
  })
})

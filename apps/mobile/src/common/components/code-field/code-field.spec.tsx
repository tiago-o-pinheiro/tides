import { beforeEach, describe, expect, it, vi } from 'vitest'
import { createElement, type ReactNode } from 'react'
import TestRenderer, { act } from 'react-test-renderer'

const device = vi.hoisted(() => ({ os: 'android' as 'android' | 'ios' }))

vi.mock('react-native', () => ({
  Platform: {
    get OS() {
      return device.os
    },
  },
  StyleSheet: { create: (styles: unknown) => styles },
}))

vi.mock('react-native-reanimated', () => ({
  default: {
    View: (props: Record<string, unknown>) =>
      createElement('AnimatedView', props, (props as { children?: ReactNode }).children),
  },
  Easing: { bezier: () => (t: number) => t },
}))

vi.mock('../../hooks/use-screen-reader', () => ({ useScreenReader: () => false }))

vi.mock('./hooks/use-code-mismatch', () => ({
  useCodeMismatch: () => ({ digitsStyle: {} }),
}))

vi.mock('./hooks/use-code-auto-submit', () => ({ useCodeAutoSubmit: () => {} }))

vi.mock('../form-field', () => ({
  FormField: (props: Record<string, unknown>) => createElement('FormField', props),
}))

import { CodeField } from './code-field'

const render = () => {
  let renderer: TestRenderer.ReactTestRenderer
  act(() => {
    renderer = TestRenderer.create(
      createElement(CodeField, {
        mode: 'dark',
        value: '',
        onChange: vi.fn(),
        onComplete: vi.fn(),
        label: 'code',
        editable: true,
        dimmed: false,
        autoFocus: true,
        mismatchToken: 0,
        hint: null,
      }),
    )
  })
  const field = () => renderer!.root.findByType('FormField' as never)
  return {
    field,
    focus: () => act(() => (field().props.onFocus as () => void)()),
    blur: () => act(() => (field().props.onBlur as () => void)()),
  }
}

describe('[CodeField]', () => {
  beforeEach(() => {
    device.os = 'android'
  })

  it('Given the field at rest, should show the six resting positions centred', () => {
    const { field } = render()

    expect(field().props.placeholder).toBe('······')
    expect(field().props.align).toBe('center')
  })

  it('Given Android focuses the empty field, should drop the resting positions so the caret sits at the centre where the first digit lands', () => {
    const { field, focus } = render()

    focus()

    expect(field().props.placeholder).toBeUndefined()
    expect(field().props.align).toBe('center')
  })

  it('Given Android leaves the field, should bring the resting positions back', () => {
    const { field, focus, blur } = render()

    focus()
    blur()

    expect(field().props.placeholder).toBe('······')
  })

  it('Given iOS, should keep the resting positions while focused', () => {
    device.os = 'ios'
    const { field, focus } = render()

    focus()

    expect(field().props.placeholder).toBe('······')
  })
})

import { describe, expect, it, vi } from 'vitest'
import { createElement, type ReactNode } from 'react'
import TestRenderer, { act } from 'react-test-renderer'
import { dictionaries, type SupportedLocale } from '@tides/translations'

const mocks = vi.hoisted(() => ({ locale: 'en' as SupportedLocale }))

vi.mock('react-native', () => ({
  Text: (props: { children?: ReactNode }) => createElement('Text', props, props.children),
  StyleSheet: { create: (styles: unknown) => styles },
}))
vi.mock('react-native-reanimated', () => ({
  Easing: { bezier: () => (progress: number) => progress },
}))
vi.mock('../../../language', () => ({
  useTranslate: () => (key: keyof typeof dictionaries.en, replace?: Record<string, string>) => {
    const value = dictionaries[mocks.locale][key]
    return value.replace(/\$\{([^}]+)\}/g, (match, name: string) => replace?.[name] ?? match)
  },
}))
vi.mock('../onboarding.theme', () => ({
  useOnbTheme: () => ({ inkTertiary: '#aaa', inkSecondary: '#ddd', hairline: '#444' }),
}))

import { TermsLine } from './terms-line'

const TEXT_TYPE: string = 'Text'

describe('[TermsLine]', () => {
  it.each(['en', 'es', 'pt-br'] as const)(
    'Given %s, should render distinct Terms and Privacy links that each respond to a press',
    (locale) => {
      mocks.locale = locale
      const onTerms = vi.fn()
      const onPrivacy = vi.fn()
      let renderer!: TestRenderer.ReactTestRenderer
      act(() => {
        renderer = TestRenderer.create(
          createElement(TermsLine, { mode: 'dark', onTerms, onPrivacy }),
        )
      })

      const links = renderer.root.findAll(
        (node) => node.type === TEXT_TYPE && node.props.accessibilityRole === 'link',
      )
      expect(links.map((node) => node.children.join(''))).toEqual([
        dictionaries[locale]['auth.terms.terms-link'],
        dictionaries[locale]['auth.terms.privacy-link'],
      ])

      act(() => {
        links[0]!.props.onPress()
        links[1]!.props.onPress()
      })
      expect(onTerms).toHaveBeenCalledOnce()
      expect(onPrivacy).toHaveBeenCalledOnce()
    },
  )
})

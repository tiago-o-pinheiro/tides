import { describe, expect, it, vi } from 'vitest'
import { createElement, type ReactNode } from 'react'
import TestRenderer, { act } from 'react-test-renderer'

vi.mock('@tides/ui', () => ({
  Button: (props: Record<string, unknown>) => createElement('Button', props),
}))

vi.mock('react-native', () => {
  const primitive = (name: string) => (props: Record<string, unknown>) =>
    createElement(name, props, (props as { children?: ReactNode }).children)
  return {
    Linking: { canOpenURL: vi.fn(() => Promise.resolve(true)), openURL: vi.fn(() => Promise.resolve()) },
    Platform: { OS: 'ios', Version: '18.0' },
    Text: primitive('Text'),
    View: primitive('View'),
    StyleSheet: { create: (styles: unknown) => styles },
  }
})

vi.mock('react-native-reanimated', () => ({
  Easing: { bezier: () => (progress: number) => progress },
}))

vi.mock('expo-constants', () => ({ default: { expoConfig: { version: '1.0.0' } } }))

vi.mock('expo-haptics', () => ({
  ImpactFeedbackStyle: { Light: 'light' },
  impactAsync: vi.fn(() => Promise.resolve()),
}))

vi.mock('../../../../../common/components', () => ({}))

vi.mock('../detail-shell', () => ({
  DetailShell: (props: Record<string, unknown>) =>
    createElement('DetailShell', props, (props as { children?: ReactNode }).children),
  DetailTitle: (props: Record<string, unknown>) =>
    createElement('DetailTitle', props, (props as { children?: ReactNode }).children),
}))

import { detailStylesFor } from './detail.styles'
import { FeedbackDetail } from './feedback-detail'
import type { SettingsDetailContext } from './settings-detail.types'

const detailStyles = detailStylesFor('dark')

const render = (): TestRenderer.ReactTestInstance => {
  let renderer: TestRenderer.ReactTestRenderer | null = null
  act(() => {
    renderer = TestRenderer.create(
      createElement(FeedbackDetail, {
        ctx: {
          t: (id: string) => id,
          language: 'es',
          onBack: vi.fn(),
        } as unknown as SettingsDetailContext,
      }),
    )
  })
  if (renderer === null) throw new Error('Feedback detail did not render')
  return (renderer as TestRenderer.ReactTestRenderer).root
}

describe('[FeedbackDetail]', () => {
  it('should opt into the centered title treatment its sibling support detail uses', () => {
    expect(render().findByType('DetailTitle' as never).props.centered).toBe(true)
  })

  it('should seat its commit action in the centered block, never the left-aligned action block', () => {
    const views = render().findAllByType('View' as never)

    expect(views.some((view) => view.props.style === detailStyles.centeredBlock)).toBe(true)
    expect(views.some((view) => view.props.style === detailStyles.actionBlock)).toBe(false)
  })
})

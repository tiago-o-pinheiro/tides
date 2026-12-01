import { describe, expect, it, vi } from 'vitest'
import { createElement, type ReactNode } from 'react'
import TestRenderer, { act } from 'react-test-renderer'

const mocks = vi.hoisted(() => ({
  openURL: vi.fn(() => Promise.resolve()),
  resolveSupportRegion: vi.fn(() => 'https://findahelpline.com'),
}))

vi.mock('@tides/ui', () => ({
  Button: (props: Record<string, unknown>) => createElement('Button', props),
}))

vi.mock('react-native', () => {
  const primitive = (name: string) => (props: Record<string, unknown>) =>
    createElement(name, props, (props as { children?: ReactNode }).children)
  return {
    Linking: { openURL: mocks.openURL },
    Platform: { OS: 'ios' },
    Text: primitive('Text'),
    View: primitive('View'),
    StyleSheet: { create: (styles: unknown) => styles },
  }
})

vi.mock('react-native-reanimated', () => ({
  Easing: { bezier: () => (progress: number) => progress },
}))

vi.mock('../../../../../common/components', () => ({}))

vi.mock('../../lib', () => ({
  resolveSupportRegion: mocks.resolveSupportRegion,
}))

vi.mock('../detail-shell', () => ({
  DetailShell: (props: Record<string, unknown>) =>
    createElement(
      'DetailShell',
      props,
      (props as { children?: ReactNode }).children,
    ),
  DetailTitle: (props: Record<string, unknown>) =>
    createElement(
      'DetailTitle',
      props,
      (props as { children?: ReactNode }).children,
    ),
}))

import { detailStylesFor } from './detail.styles'
import { ResourcesDetail } from './resources-detail'
import type { SettingsDetailContext } from './settings-detail.types'

const detailStyles = detailStylesFor('dark')

const render = (): TestRenderer.ReactTestInstance => {
  let renderer: TestRenderer.ReactTestRenderer | null = null
  act(() => {
    renderer = TestRenderer.create(
      createElement(ResourcesDetail, {
        ctx: {
          t: (id: string) => id,
          onBack: vi.fn(),
          detailIsRoot: true,
        } as unknown as SettingsDetailContext,
      }),
    )
  })
  if (renderer === null) throw new Error('Resources detail did not render')
  return (renderer as TestRenderer.ReactTestRenderer).root
}

describe('[ResourcesDetail]', () => {
  it('should opt this support detail into the centered title treatment', () => {
    const title = render().findByType('DetailTitle' as never)

    expect(title.props.centered).toBe(true)
    expect(title.props.aside).toBe('you.support.resources.aside')
    expect(title.props.children).toBe('you.support.resources.label')
  })

  it('should use one standard commit action in the centred block', () => {
    const root = render()
    const buttons = root.findAllByType('Button' as never)

    expect(buttons).toHaveLength(1)
    expect(buttons[0]?.props.label).toBe('you.support.resources.find-line')
    expect(buttons[0]?.props.variant).toBeUndefined()
    expect(
      root
        .findAllByType('View' as never)
        .some((view) => view.props.style === detailStyles.centeredBlock),
    ).toBe(true)
  })

  it('Given the support action is pressed, should open the reviewed regional resource URL', () => {
    mocks.openURL.mockClear()
    mocks.resolveSupportRegion.mockClear()
    const button = render().findByType('Button' as never)

    act(() => {
      button.props.onPress()
    })

    expect(mocks.resolveSupportRegion).toHaveBeenCalledTimes(1)
    expect(mocks.openURL).toHaveBeenCalledWith('https://findahelpline.com')
  })

  it('should preserve the emergency and disclaimer in reading order at the reviewed type ceiling', () => {
    const texts = render().findAllByType('Text' as never)

    expect(texts.map((text) => text.props.children)).toEqual([
      'you.support.resources.emergency',
      'you.support.resources.disclaimer',
    ])
    expect(texts.map((text) => text.props.maxFontSizeMultiplier)).toEqual([1.6, 1.6])
  })

  it('Given the support shortcut owns the detail, should keep the close label on its back action', () => {
    expect(render().findByType('DetailShell' as never).props.backLabel).toBe(
      'you.settings.action.close',
    )
  })
})

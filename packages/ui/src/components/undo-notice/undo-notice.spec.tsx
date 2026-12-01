import { beforeEach, describe, expect, it, vi } from 'vitest'
import { createElement } from 'react'
import TestRenderer, { act } from 'react-test-renderer'
import { palettes, radius, sizes, spacing, typography, type ThemeScheme } from '@tides/styleguide'

const mocks = vi.hoisted(() => ({ announce: vi.fn(), platform: { OS: 'ios' } }))

vi.mock('react-native', () => {
  const primitive = (name: string) => (props: Record<string, unknown>) =>
    createElement(name, props, (props as { children?: unknown }).children as never)
  return {
    View: primitive('View'),
    Text: primitive('Text'),
    StyleSheet: { create: (styles: unknown) => styles },
    Platform: mocks.platform,
    AccessibilityInfo: {
      announceForAccessibility: mocks.announce,
      isReduceMotionEnabled: () => Promise.resolve(false),
      addEventListener: () => ({ remove: () => {} }),
    },
  }
})

vi.mock('react-native-reanimated', () => ({
  default: { View: (props: Record<string, unknown>) => createElement('AnimatedView', props, props.children as never) },
  Easing: { bezier: () => (progress: number) => progress },
}))

vi.mock('../quiet-action', () => ({
  QuietAction: (props: Record<string, unknown>) => createElement('QuietAction', props),
}))

vi.mock('./hooks/use-notice-fade', () => ({
  useNoticeFade: (fading: boolean) => ({ animatedStyle: { opacity: fading ? 0 : 1 } }),
}))

import { ThemeProvider } from '../../theme'
import { UndoNotice } from './index'

const flatten = (style: unknown): Record<string, unknown> =>
  Array.isArray(style)
    ? Object.assign({}, ...style.map(flatten))
    : ((style ?? {}) as Record<string, unknown>)

const render = (scheme: ThemeScheme, props: Partial<Parameters<typeof UndoNotice>[0]> = {}) => {
  let renderer: TestRenderer.ReactTestRenderer
  act(() => {
    renderer = TestRenderer.create(
      createElement(ThemeProvider, {
        scheme,
        children: createElement(UndoNotice, {
          message: 'Let go: the lease',
          actionLabel: 'Undo',
          actionAccessibilityLabel: 'Bring back the lease',
          onUndo: vi.fn(),
          ...props,
        }),
      }),
    )
  })
  return renderer!.root
}

describe('[UndoNotice]', () => {
  beforeEach(() => {
    mocks.announce.mockClear()
    mocks.platform.OS = 'ios'
  })

  it.each(['dark', 'light'] as const)('Given %s, should sit on the well surface with the sub-line face', (scheme) => {
    const root = render(scheme)
    const bar = root.findByType('AnimatedView' as never)
    const message = root.findByType('Text' as never)

    expect(flatten(bar.props.style)).toMatchObject({
      flexDirection: 'row',
      flexWrap: 'wrap',
      justifyContent: 'space-between',
      columnGap: spacing[3],
      minHeight: sizes.touchTarget.min,
      paddingLeft: spacing[4],
      paddingRight: spacing[1],
      borderRadius: radius.lg,
      backgroundColor: palettes[scheme].surface.well,
      opacity: 1,
    })
    expect(bar.props.accessibilityLiveRegion).toBe('none')
    expect(flatten(message.props.style)).toMatchObject({
      fontSize: typography.bodySmall.fontSize,
      color: palettes[scheme].text.secondary,
      flexShrink: 1,
    })
    expect(message.props.maxFontSizeMultiplier).toBe(sizes.fontScaleCeiling.body)
  })

  it('Given the notice mounts on iOS, should announce its message once and carry no live region', () => {
    const bar = render('dark').findByType('AnimatedView' as never)

    expect(mocks.announce).toHaveBeenCalledTimes(1)
    expect(mocks.announce).toHaveBeenCalledWith('Let go: the lease')
    expect(bar.props.accessibilityLiveRegion).toBe('none')
  })

  it('Given the notice mounts on Android, should be a polite live region and make no separate announcement', () => {
    mocks.platform.OS = 'android'
    const bar = render('dark').findByType('AnimatedView' as never)

    expect(mocks.announce).not.toHaveBeenCalled()
    expect(bar.props.accessibilityLiveRegion).toBe('polite')
  })

  it('Given the action, should be a chrome-scale quiet action that calls onUndo', () => {
    const onUndo = vi.fn()
    const action = render('dark', { onUndo }).findByType('QuietAction' as never)

    expect(action.props).toMatchObject({
      scale: 'chrome',
      tone: 'secondary',
      surface: 'plate',
      label: 'Undo',
      accessibilityLabel: 'Bring back the lease',
    })
    act(() => action.props.onPress())
    expect(onUndo).toHaveBeenCalledTimes(1)
  })

  it('Given fading, should hand the fade to the bar', () => {
    const bar = render('dark', { fading: true }).findByType('AnimatedView' as never)

    expect(flatten(bar.props.style).opacity).toBe(0)
  })

  it('Given the notice is fading, should disable Undo and hide it from touch and assistive tech', () => {
    const root = render('dark', { fading: true })
    const action = root.findByType('QuietAction' as never)
    const shield = root.findAllByType('View' as never).find((node) => node.props.importantForAccessibility === 'no-hide-descendants')!

    expect(action.props.disabled).toBe(true)
    expect(shield.props.pointerEvents).toBe('none')
    expect(shield.props.accessibilityElementsHidden).toBe(true)
  })

  it('Given the notice is live, should leave Undo enabled and reachable', () => {
    const root = render('dark')

    expect(root.findByType('QuietAction' as never).props.disabled).toBe(false)
    expect(root.findAllByType('View' as never).some((node) => node.props.importantForAccessibility === 'no-hide-descendants')).toBe(false)
  })
})

import { describe, expect, it, vi } from 'vitest'
import { createElement, type ReactNode } from 'react'
import TestRenderer, { act } from 'react-test-renderer'

vi.mock('react-native', () => {
  const primitive = (name: string) => (props: Record<string, unknown>) =>
    createElement(name, props, (props as { children?: ReactNode }).children)
  return { View: primitive('View'), StyleSheet: { create: (styles: unknown) => styles } }
})
vi.mock('react-native-reanimated', () => ({ Easing: { bezier: () => (progress: number) => progress } }))
vi.mock('@tides/ui', () => ({
  Button: (props: Record<string, unknown>) => createElement('Button', props),
  QuietAction: (props: Record<string, unknown>) => createElement('QuietAction', props),
}))
vi.mock('@tides/ui/theme', async () => {
  const { palettes } = await vi.importActual<typeof import('@tides/styleguide')>('@tides/styleguide')
  return {
    useTheme: () => ({ colors: palettes.dark, scheme: 'dark' }),
    byScheme: <T,>(build: (colors: unknown) => T) => () => build(palettes.dark),
  }
})
vi.mock('../../../../language', () => ({ useTranslate: () => (key: string) => key }))
vi.mock('../../../awareness/components/awareness-intro-host', () => ({
  AwarenessIntroHost: (props: Record<string, unknown>) => createElement('AwarenessIntroHost', props),
}))
vi.mock('../noticed-sub', () => ({ NoticedSub: () => createElement('NoticedSub') }))

import { NoticedOffer } from './noticed-offer'

const mount = (onDismiss = vi.fn()) => {
  let tree!: TestRenderer.ReactTestRenderer
  act(() => {
    tree = TestRenderer.create(createElement(NoticedOffer, { onDismiss }))
  })
  return { root: tree.root, onDismiss }
}

describe('[NoticedOffer]', () => {
  it('Given the offer, should say what Tides does and offer a compact Switch on beside a quiet Not now', () => {
    const { root } = mount()

    expect(root.findAllByType('NoticedSub' as never)).toHaveLength(1)
    expect(root.findByType('Button' as never).props).toMatchObject({
      size: 'compact',
      variant: 'secondary',
      label: 'echoes.noticed.switch-on',
    })
    expect(root.findByType('QuietAction' as never).props).toMatchObject({
      label: 'you.noticed.invite.dismiss',
      tone: 'tertiary',
      surface: 'plate',
    })
  })

  it('Given Switch on, should open the one intro and never grant by itself', () => {
    const { root } = mount()
    expect(root.findByType('AwarenessIntroHost' as never).props.visible).toBe(false)

    act(() => root.findByType('Button' as never).props.onPress())

    expect(root.findByType('AwarenessIntroHost' as never).props.visible).toBe(true)
    act(() => root.findByType('AwarenessIntroHost' as never).props.onClose())
    expect(root.findByType('AwarenessIntroHost' as never).props.visible).toBe(false)
  })

  it('Given Not now, should dismiss and open nothing', () => {
    const { root, onDismiss } = mount()

    act(() => root.findByType('QuietAction' as never).props.onPress())

    expect(onDismiss).toHaveBeenCalledTimes(1)
    expect(root.findByType('AwarenessIntroHost' as never).props.visible).toBe(false)
  })
})

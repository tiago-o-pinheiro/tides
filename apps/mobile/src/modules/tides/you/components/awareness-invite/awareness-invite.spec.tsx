import { beforeEach, describe, expect, it, vi } from 'vitest'
import { createElement, type ReactNode } from 'react'
import TestRenderer, { act } from 'react-test-renderer'

const env = vi.hoisted(() => ({
  dismissed: false,
  invitable: true,
  dismiss: vi.fn(),
}))

vi.mock('react-native', () => {
  const primitive = (name: string) => (props: Record<string, unknown>) =>
    createElement(name, props, (props as { children?: ReactNode }).children)
  return {
    Text: primitive('Text'),
    View: primitive('View'),
    StyleSheet: { create: (styles: unknown) => styles },
  }
})
vi.mock('react-native-reanimated', () => {
  const layout = { duration: () => ({ easing: () => ({}) }) }
  return {
    default: { View: (props: Record<string, unknown>) => createElement('AnimatedView', props, (props as { children?: ReactNode }).children) },
    FadeIn: layout,
    FadeOut: layout,
    Easing: { bezier: () => (progress: number) => progress },
  }
})
vi.mock('../../../../../common/hooks/use-reduce-motion', () => ({ useReduceMotion: () => false }))
vi.mock('@tides/ui', () => ({
  Button: (props: Record<string, unknown>) => createElement('Button', props),
  Plate: (props: Record<string, unknown>) => createElement('Plate', props),
  SectionHeader: (props: Record<string, unknown>) => createElement('SectionHeader', props),
  QuietAction: (props: Record<string, unknown>) => createElement('QuietAction', props),
}))
vi.mock('../../../../../common/components', () => ({}))
vi.mock('../../../../language', () => ({ useTranslate: () => (id: string) => id }))
vi.mock('../../../awareness/components/awareness-intro-host', () => ({
  AwarenessIntroHost: (props: Record<string, unknown>) => createElement('AwarenessIntroHost', props),
}))
vi.mock('./hooks/use-invite-dismissed', () => ({
  useInviteDismissed: () => ({ isDismissed: env.dismissed, dismiss: env.dismiss }),
}))

import { AwarenessInvite } from './awareness-invite'

const mount = () => {
  let tree: TestRenderer.ReactTestRenderer | null = null
  act(() => {
    tree = TestRenderer.create(createElement(AwarenessInvite, { userId: 'u1', invitable: env.invitable }))
  })
  const rendered = tree as unknown as TestRenderer.ReactTestRenderer
  return {
    rendered,
    popup: () => rendered.root.findByType('AwarenessIntroHost' as never).props,
    open: () => rendered.root.findByType('Button' as never).props,
    dismissAction: () => rendered.root.findByType('QuietAction' as never).props,
  }
}

describe('[AwarenessInvite]', () => {
  beforeEach(() => {
    env.dismissed = false
    env.invitable = true
    env.dismiss.mockReset()
  })

  it('Given an open door, should show the consent title, the sub line and both actions', () => {
    const { rendered, open, dismissAction } = mount()

    expect(rendered.root.findByType('SectionHeader' as never).props.title).toBe('awareness.consent.title')
    expect(open().label).toBe('you.noticed.invite.open')
    expect(dismissAction().label).toBe('you.noticed.invite.dismiss')
  })

  it('Given Saber más, should open the consent popup and close it when it is done', () => {
    const { popup, open } = mount()
    expect(popup().visible).toBe(false)

    act(() => open().onPress())
    expect(popup().visible).toBe(true)

    act(() => popup().onClose())
    expect(popup().visible).toBe(false)
  })

  it('Given Ahora no, should dismiss', () => {
    const { dismissAction } = mount()

    dismissAction().onPress()

    expect(env.dismiss).toHaveBeenCalledTimes(1)
  })

  it('Given a dismissed door, should keep the plate away and the popup mounted', () => {
    env.dismissed = true

    const { rendered, popup } = mount()

    expect(rendered.root.findAllByType('Plate' as never)).toHaveLength(0)
    expect(popup().visible).toBe(false)
  })

  it('Given the door is no longer invitable, should drop the plate but keep the popup mounted', () => {
    env.invitable = false

    const { rendered, popup } = mount()

    expect(rendered.root.findAllByType('Plate' as never)).toHaveLength(0)
    expect(popup().visible).toBe(false)
  })
})

import { beforeEach, describe, expect, it, vi } from 'vitest'
import { createElement, type ReactNode } from 'react'
import TestRenderer, { act } from 'react-test-renderer'
import { type Models } from '@tides/models'
import { sizes } from '@tides/styleguide'

const env = vi.hoisted(() => ({
  user: null as Partial<Models.User> | null,
  dismissed: false,
  dismiss: vi.fn(),
}))

vi.mock('react-native', () => {
  const primitive = (name: string) => (props: Record<string, unknown>) =>
    createElement(name, props, (props as { children?: ReactNode }).children)
  return { View: primitive('View'), StyleSheet: { create: (styles: unknown) => styles } }
})
vi.mock('react-native-reanimated', () => ({
  default: { View: (props: Record<string, unknown>) => createElement('AnimatedView', props, props.children as ReactNode) },
  Easing: { bezier: () => (progress: number) => progress },
}))
vi.mock('@tides/ui', () => ({
  BoxHeader: (props: Record<string, unknown>) => createElement('BoxHeader', props),
  Plate: (props: Record<string, unknown>) => createElement('Plate', props, props.children as ReactNode),
}))
vi.mock('@tides/ui/theme', async () => {
  const { palettes } = await vi.importActual<typeof import('@tides/styleguide')>('@tides/styleguide')
  return {
    useTheme: () => ({ colors: palettes.dark, scheme: 'dark' }),
    byScheme: <T,>(build: (colors: unknown) => T) => () => build(palettes.dark),
  }
})
vi.mock('../../../../core/services/auth', () => ({ useAuth: () => ({ user: env.user }) }))
vi.mock('../../../language', () => ({ useTranslate: () => (key: string) => key }))
vi.mock('../../components/tide-line-mark', () => ({
  TideLineMark: (props: Record<string, unknown>) => createElement('TideLineMark', props),
}))
vi.mock('../../you/components/awareness-invite/hooks/use-invite-dismissed', () => ({
  useInviteDismissed: () => ({ isDismissed: env.dismissed, dismiss: env.dismiss }),
}))
vi.mock('../hooks/use-box-crossfade', () => ({ useBoxCrossfade: () => ({}) }))
vi.mock('./noticed-offer', () => ({
  NoticedOffer: (props: Record<string, unknown>) => createElement('NoticedOffer', props),
}))
vi.mock('./noticed-on', () => ({
  NoticedOn: (props: Record<string, unknown>) => createElement('NoticedOn', props),
}))

import { NoticedBox } from './noticed-box'

const VIEW = { impressions: [], setAside: [], enabled: true, consent: 'granted', offerable: true } as unknown as Models.AwarenessView

const mount = (view: Models.AwarenessView | null = VIEW, supportActive = false) => {
  let tree!: TestRenderer.ReactTestRenderer
  act(() => {
    tree = TestRenderer.create(createElement(NoticedBox, { view, supportActive }))
  })
  return tree.root
}

describe('[NoticedBox]', () => {
  beforeEach(() => {
    env.user = { id: 'u1', entryCount: 4, awarenessConsent: 'granted', awarenessOfferable: true }
    env.dismissed = false
    env.dismiss.mockReset()
  })

  it('Given consent granted, should be the one raised box titled in its own words with the 28 mark', () => {
    const root = mount()

    expect(root.findByType('Plate' as never).props.variant).toBe('raised')
    expect(root.findByType('BoxHeader' as never).props.title).toBe('echoes.noticed.title')
    expect(root.findByType('BoxHeader' as never).props.glyph.props.size).toBe(sizes.boxHeader.mark)
    expect(root.findByType('NoticedOn' as never).props.view).toBe(VIEW)
    expect(root.findAllByType('NoticedOffer' as never)).toHaveLength(0)
  })

  it('Given never chosen and offerable, should offer, and hand Not now the shared dismissal', () => {
    env.user = { ...env.user, awarenessConsent: 'never-chosen' }
    const offer = mount().findByType('NoticedOffer' as never)

    act(() => offer.props.onDismiss())

    expect(env.dismiss).toHaveBeenCalledTimes(1)
  })

  it.each([
    ['a view still loading', () => mount(null)],
    ['the care state', () => mount(VIEW, true)],
  ])('Given %s, should draw nothing at all', (_name, run) => {
    expect(run().findAllByType('Plate' as never)).toHaveLength(0)
  })

  it('Given the offer dismissed, should draw nothing', () => {
    env.user = { ...env.user, awarenessConsent: 'never-chosen' }
    env.dismissed = true

    expect(mount().findAllByType('Plate' as never)).toHaveLength(0)
  })

  it('Given consent withdrawn, should draw nothing', () => {
    env.user = { ...env.user, awarenessConsent: 'withdrawn' }

    expect(mount().findAllByType('Plate' as never)).toHaveLength(0)
  })

  it('Given a fresh account with no check-in, should draw nothing', () => {
    env.user = { ...env.user, awarenessConsent: 'never-chosen', entryCount: 0 }

    expect(mount().findAllByType('Plate' as never)).toHaveLength(0)
  })

  it('Given no user, should draw nothing', () => {
    env.user = null

    expect(mount().findAllByType('Plate' as never)).toHaveLength(0)
  })
})

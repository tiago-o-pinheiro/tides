import { beforeEach, describe, expect, it, vi } from 'vitest'
import { createElement } from 'react'
import TestRenderer, { act } from 'react-test-renderer'
import { type Models } from '@tides/models'

const mocks = vi.hoisted(() => ({
  announce: vi.fn(),
  handleAwarenessChange: vi.fn(async () => {}),
  track: vi.fn((_key: string, task: () => Promise<unknown>) => {
    void task()
  }),
  onOpenDetail: vi.fn(),
}))

vi.mock('../../../../../common/components', () => ({
  useHaze: () => ({ show: vi.fn(), dismissAll: vi.fn(), dedupeReset: vi.fn() }),
}))
vi.mock('../../../../../common/widgets', () => ({
  AmbientSwitch: (props: Record<string, unknown>) => createElement('AmbientSwitch', props),
}))
vi.mock('../awareness-off-confirm', () => ({
  AwarenessOffConfirm: (props: Record<string, unknown>) => createElement('AwarenessOffConfirm', props),
}))
vi.mock('../../hooks/use-awareness-toggle', () => ({
  useAwarenessToggle: () => ({ handleAwarenessChange: mocks.handleAwarenessChange, announceAwarenessOn: mocks.announce }),
}))
vi.mock('../../../awareness/components/awareness-intro-host', () => ({
  AwarenessIntroHost: (props: Record<string, unknown>) => createElement('AwarenessIntroHost', props),
}))
vi.mock('../settings-row', () => ({
  SettingsRow: (props: Record<string, unknown>) =>
    createElement('SettingsRow', props, props.control as never),
}))

import { AwarenessRow } from './awareness-row'

const ROW = {
  id: 'awareness',
  kind: 'data-toggle' as const,
  toggleId: 'awareness' as const,
  labelKey: 'you.data.awareness.label' as const,
  promptKey: 'you.data.awareness.prompt' as const,
}

const render = (user: Partial<Models.User> | null) => {
  let renderer!: TestRenderer.ReactTestRenderer
  act(() => {
    renderer = TestRenderer.create(
      createElement(AwarenessRow, {
        row: ROW,
        ctx: {
          t: ((key: string) => key) as never,
          user: user as Models.User | null,
          isSaving: () => false,
          track: mocks.track,
          onOpenDetail: mocks.onOpenDetail,
        },
      }),
    )
  })
  return renderer
}

describe('[AwarenessRow]', () => {
  beforeEach(() => {
    mocks.handleAwarenessChange.mockClear()
    mocks.announce.mockClear()
    mocks.track.mockClear()
    mocks.onOpenDetail.mockClear()
  })

  it('Given no stored choice, should read Off', () => {
    expect(render(null).root.findByType('AmbientSwitch' as never).props.on).toBe(false)
  })

  it('Given consent withdrawn, should read Off', () => {
    expect(render({ awarenessConsent: 'withdrawn' }).root.findByType('AmbientSwitch' as never).props.on).toBe(false)
  })

  it('Given consent granted, should read On', () => {
    expect(render({ awarenessConsent: 'granted' }).root.findByType('AmbientSwitch' as never).props.on).toBe(true)
  })

  it('Given the account is not offerable, should render nothing', () => {
    expect(render({ awarenessOfferable: false }).toJSON()).toBeNull()
  })

  it('Given the switch turned off while on, should open the confirm in place and send nothing', () => {
    const renderer = render({ awarenessConsent: 'granted' })

    act(() => {
      renderer.root.findByType('AmbientSwitch' as never).props.onChange(false)
    })

    expect(renderer.root.findAllByType('AwarenessOffConfirm' as never)).toHaveLength(1)
    expect(renderer.root.findByType('AmbientSwitch' as never).props.on).toBe(true)
    expect(mocks.track).not.toHaveBeenCalled()
    expect(mocks.handleAwarenessChange).not.toHaveBeenCalled()
  })

  it('Given the confirm committed, should save only awareness through the row save state', () => {
    const renderer = render({ awarenessConsent: 'granted' })
    act(() => {
      renderer.root.findByType('AmbientSwitch' as never).props.onChange(false)
    })

    act(() => {
      renderer.root.findByType('AwarenessOffConfirm' as never).props.onCommit()
    })

    expect(mocks.track).toHaveBeenCalledWith('awareness', expect.any(Function))
    expect(mocks.handleAwarenessChange).toHaveBeenCalledWith(false)
    expect(renderer.root.findAllByType('AwarenessOffConfirm' as never)).toHaveLength(0)
  })

  it('Given the confirm cancelled, should collapse and send nothing', () => {
    const renderer = render({ awarenessConsent: 'granted' })
    act(() => {
      renderer.root.findByType('AmbientSwitch' as never).props.onChange(false)
    })

    act(() => {
      renderer.root.findByType('AwarenessOffConfirm' as never).props.onCancel()
    })

    expect(renderer.root.findAllByType('AwarenessOffConfirm' as never)).toHaveLength(0)
    expect(mocks.track).not.toHaveBeenCalled()
  })

  it('Given the switch turned on, should open the intro and never grant or save by itself', () => {
    const renderer = render({ awarenessConsent: 'withdrawn' })

    act(() => {
      renderer.root.findByType('AmbientSwitch' as never).props.onChange(true)
    })

    const host = renderer.root.findByType('AwarenessIntroHost' as never)
    expect(host.props.visible).toBe(true)
    expect(mocks.handleAwarenessChange).not.toHaveBeenCalled()
    expect(mocks.track).not.toHaveBeenCalled()
    expect(renderer.root.findByType('AmbientSwitch' as never).props.on).toBe(false)
    expect(renderer.root.findAllByType('AwarenessOffConfirm' as never)).toHaveLength(0)
  })

  it('Given the intro closed, should hide it again, and given the grant landed, should say it picked up', () => {
    const renderer = render({ awarenessConsent: 'withdrawn' })
    act(() => {
      renderer.root.findByType('AmbientSwitch' as never).props.onChange(true)
    })

    act(() => {
      renderer.root.findByType('AwarenessIntroHost' as never).props.onGranted()
      renderer.root.findByType('AwarenessIntroHost' as never).props.onClose()
    })

    expect(mocks.announce).toHaveBeenCalledTimes(1)
    expect(renderer.root.findByType('AwarenessIntroHost' as never).props.visible).toBe(false)
  })

  it('Given the intro never opened, should keep it hidden', () => {
    expect(render({ awarenessConsent: 'withdrawn' }).root.findByType('AwarenessIntroHost' as never).props.visible).toBe(false)
  })

  it('Given the row pressed, should open the awareness detail', () => {
    const renderer = render({})

    act(() => {
      renderer.root.findByType('SettingsRow' as never).props.onPress()
    })

    expect(mocks.onOpenDetail).toHaveBeenCalledWith({ kind: 'data-toggle', id: 'awareness' })
  })
})

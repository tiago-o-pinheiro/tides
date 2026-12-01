import { beforeEach, describe, expect, it, vi } from 'vitest'
import { createElement, type ReactNode } from 'react'
import TestRenderer, { act } from 'react-test-renderer'
import { type Models } from '@tides/models'

const mocks = vi.hoisted(() => ({
  announce: vi.fn(),
  platform: { OS: 'android' },
  handleDreamJournalChange: vi.fn(async () => {}),
  handleResurfacingChange: vi.fn(async () => {}),
  handleAwarenessChange: vi.fn(async () => {}),
  track: vi.fn((_key: string, task: () => Promise<unknown>) => {
    void task()
  }),
}))

vi.mock('react-native', () => ({
  Platform: mocks.platform,
  View: ({ children }: { children?: ReactNode }) => createElement('View', null, children),
  StyleSheet: { create: (styles: unknown) => styles },
}))
vi.mock('react-native-reanimated', () => ({ Easing: { bezier: () => (t: number) => t } }))
vi.mock('@tides/ui/theme', () => ({
  useTheme: () => ({ scheme: 'dark' }),
  byScheme: () => () => ({ toggleRow: {} }),
}))
vi.mock('./detail.styles', () => ({ detailStylesFor: () => ({ toggleRow: {} }) }))
vi.mock('../../../../../common/widgets', () => ({
  AmbientSwitch: (props: Record<string, unknown>) => createElement('AmbientSwitch', props),
}))
vi.mock('../detail-shell', () => ({
  DetailShell: ({ children }: { children?: ReactNode }) => createElement('DetailShell', null, children),
  DetailTitle: (props: { aside: string; children?: ReactNode }) =>
    createElement('DetailTitle', { aside: props.aside }, props.children),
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
vi.mock('../../hooks/use-dream-journal-toggle', () => ({
  useDreamJournalToggle: () => ({ handleDreamJournalChange: mocks.handleDreamJournalChange }),
}))

import { DataToggleDetail, dataToggleValueOf } from './data-toggle-detail'
import type { SettingsDetailContext } from './settings-detail.types'

const ctxFor = (user: Partial<Models.User> | null) =>
  ({
    t: (key: string) => key,
    user,
    haze: { show: vi.fn(), dismissAll: vi.fn(), dedupeReset: vi.fn() },
    toggles: {
      handleAiReflectionsChange: vi.fn(async () => {}),
      handleResurfacingChange: mocks.handleResurfacingChange,
    },
    rowSaveState: { isSaving: () => false, track: mocks.track },
    onBack: vi.fn(),
  }) as unknown as SettingsDetailContext

const render = (user: Partial<Models.User> | null, id: 'ai' | 'dreams' | 'awareness' = 'dreams') => {
  let renderer!: TestRenderer.ReactTestRenderer
  act(() => {
    renderer = TestRenderer.create(createElement(DataToggleDetail, { ctx: ctxFor(user), id }))
  })
  return renderer
}

describe('[dataToggleValueOf]', () => {
  it('Given no stored choice, should read dreams Off while its siblings read On', () => {
    expect(dataToggleValueOf('dreams', null)).toBe(false)
    expect(dataToggleValueOf('ai', null)).toBe(true)
    expect(dataToggleValueOf('resurfacing', null)).toBe(true)
  })

  it('Given the journal switched on, should read On', () => {
    expect(dataToggleValueOf('dreams', { dreamJournalEnabled: true } as Models.User)).toBe(true)
  })
})

describe('[DataToggleDetail] awareness', () => {
  beforeEach(() => {
    mocks.handleAwarenessChange.mockClear()
    mocks.announce.mockClear()
    mocks.handleDreamJournalChange.mockClear()
    mocks.track.mockClear()
  })

  it('Given only a granted consent, should read On', () => {
    expect(dataToggleValueOf('awareness', null)).toBe(false)
    expect(dataToggleValueOf('awareness', { awarenessConsent: 'withdrawn' } as Models.User)).toBe(false)
    expect(dataToggleValueOf('awareness', { awarenessConsent: 'granted' } as Models.User)).toBe(true)
  })

  it('Given the awareness detail, should carry the prompt as its aside', () => {
    const renderer = render({}, 'awareness')

    expect(renderer.root.findByType('DetailTitle' as never).props.aside).toBe(
      'you.data.awareness.prompt',
    )
  })

  it('Given the switch is off, should read Off', () => {
    const renderer = render({ awarenessConsent: 'withdrawn' }, 'awareness')

    expect(renderer.root.findByType('AmbientSwitch' as never).props.on).toBe(false)
  })

  it('Given the switch turned off while on, should open the confirm and send nothing', () => {
    const renderer = render({ awarenessConsent: 'granted' }, 'awareness')

    act(() => {
      renderer.root.findByType('AmbientSwitch' as never).props.onChange(false)
    })

    expect(renderer.root.findAllByType('AwarenessOffConfirm' as never)).toHaveLength(1)
    expect(renderer.root.findByType('AmbientSwitch' as never).props.on).toBe(true)
    expect(mocks.handleAwarenessChange).not.toHaveBeenCalled()
    expect(mocks.track).not.toHaveBeenCalled()
  })

  it('Given the confirm committed, should erase through the shipped call and collapse', () => {
    const renderer = render({ awarenessConsent: 'granted' }, 'awareness')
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
    const renderer = render({ awarenessConsent: 'granted' }, 'awareness')
    act(() => {
      renderer.root.findByType('AmbientSwitch' as never).props.onChange(false)
    })

    act(() => {
      renderer.root.findByType('AwarenessOffConfirm' as never).props.onCancel()
    })

    expect(renderer.root.findAllByType('AwarenessOffConfirm' as never)).toHaveLength(0)
    expect(mocks.handleAwarenessChange).not.toHaveBeenCalled()
  })

  it('Given the switch turned on, should open the intro and never grant or save by itself', () => {
    const renderer = render({ awarenessConsent: 'withdrawn' }, 'awareness')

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
    const renderer = render({ awarenessConsent: 'withdrawn' }, 'awareness')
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
    expect(render({ awarenessConsent: 'withdrawn' }, 'awareness').root.findByType('AwarenessIntroHost' as never).props.visible).toBe(false)
  })
})

describe('[DataToggleDetail] dreams', () => {
  beforeEach(() => {
    mocks.handleDreamJournalChange.mockClear()
    mocks.handleResurfacingChange.mockClear()
    mocks.track.mockClear()
  })

  it('Given the dreams detail, should carry the prompt as its aside — the privacy aside waits for legal', () => {
    const title = render({}).root.findByType('DetailTitle' as never)

    expect(title.props.aside).toBe('you.data.dreams.prompt')
  })

  it('Given the switch turned on, should save only the dream journal', () => {
    const renderer = render({ dreamJournalEnabled: false })

    act(() => {
      renderer.root.findByType('AmbientSwitch' as never).props.onChange(true)
    })

    expect(mocks.handleDreamJournalChange).toHaveBeenCalledWith(true)
    expect(mocks.handleResurfacingChange).not.toHaveBeenCalled()
    expect(mocks.track).toHaveBeenCalledWith('dreams', expect.any(Function))
  })
})

describe('[DataToggleDetail] AI explanation', () => {
  it('Given iOS, should explain the named provider and data choice; Android keeps its existing aside', () => {
    try {
      mocks.platform.OS = 'ios'
      expect(render({ aiReflectionsEnabled: false }, 'ai').root.findByType('DetailTitle' as never).props.aside)
        .toBe('you.data.ai.aside-ios')
      mocks.platform.OS = 'android'
      expect(render({ aiReflectionsEnabled: true }, 'ai').root.findByType('DetailTitle' as never).props.aside)
        .toBe('you.data.ai.aside')
    } finally {
      mocks.platform.OS = 'android'
    }
  })
})

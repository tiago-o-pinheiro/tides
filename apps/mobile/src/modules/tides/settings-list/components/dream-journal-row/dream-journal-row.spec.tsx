import { beforeEach, describe, expect, it, vi } from 'vitest'
import { createElement } from 'react'
import TestRenderer, { act } from 'react-test-renderer'
import { type Models } from '@tides/models'

const mocks = vi.hoisted(() => ({
  available: true,
  handleDreamJournalChange: vi.fn(async () => {}),
  track: vi.fn((_key: string, task: () => Promise<unknown>) => {
    void task()
  }),
  onOpenDetail: vi.fn(),
}))

vi.mock('@tides/ui/hooks/use-platform-feature', () => ({
  usePlatformFeature: () => mocks.available,
}))
vi.mock('../../../../../common/components', () => ({
  useHaze: () => ({ show: vi.fn(), dismissAll: vi.fn(), dedupeReset: vi.fn() }),
}))
vi.mock('../../../../../common/widgets', () => ({
  AmbientSwitch: (props: Record<string, unknown>) => createElement('AmbientSwitch', props),
}))
vi.mock('../../hooks/use-dream-journal-toggle', () => ({
  useDreamJournalToggle: () => ({ handleDreamJournalChange: mocks.handleDreamJournalChange }),
}))
vi.mock('../settings-row', () => ({
  SettingsRow: (props: Record<string, unknown>) =>
    createElement('SettingsRow', props, props.control as never),
}))

import { DreamJournalRow } from './dream-journal-row'

const ROW = {
  id: 'dream-journal',
  kind: 'data-toggle' as const,
  toggleId: 'dreams' as const,
  labelKey: 'you.data.dreams.label' as const,
  promptKey: 'you.data.dreams.prompt' as const,
}

const t = ((key: string) => key) as never

const render = (user: Partial<Models.User> | null) => {
  let renderer!: TestRenderer.ReactTestRenderer
  act(() => {
    renderer = TestRenderer.create(
      createElement(DreamJournalRow, {
        row: ROW,
        ctx: {
          t,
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

describe('[DreamJournalRow]', () => {
  beforeEach(() => {
    mocks.available = true
    mocks.handleDreamJournalChange.mockClear()
    mocks.track.mockClear()
    mocks.onOpenDetail.mockClear()
  })

  it('Given a build without dreams, should render no row at all', () => {
    mocks.available = false

    expect(render({ dreamJournalEnabled: true }).toJSON()).toBeNull()
  })

  it('Given a user who never chose, should read Off', () => {
    const renderer = render({})

    expect(renderer.root.findByType('AmbientSwitch' as never).props.on).toBe(false)
  })

  it('Given a cached 1.1 user with no such field, should read Off', () => {
    expect(render(null).root.findByType('AmbientSwitch' as never).props.on).toBe(false)
  })

  it('Given the switch turned on, should save through the dream journal handler under its own row key', () => {
    const renderer = render({ dreamJournalEnabled: false })

    act(() => {
      renderer.root.findByType('AmbientSwitch' as never).props.onChange(true)
    })

    expect(mocks.track).toHaveBeenCalledWith('dream-journal', expect.any(Function))
    expect(mocks.handleDreamJournalChange).toHaveBeenCalledWith(true)
  })

  it('Given the row itself pressed, should open the dreams detail', () => {
    const renderer = render({ dreamJournalEnabled: true })

    act(() => {
      renderer.root.findByType('SettingsRow' as never).props.onPress()
    })

    expect(mocks.onOpenDetail).toHaveBeenCalledWith({ kind: 'data-toggle', id: 'dreams' })
  })

  it('Given a screen reader, should hint what the switch adds', () => {
    expect(render({}).root.findByType('SettingsRow' as never).props.accessibilityHint).toBe(
      'you.data.dreams.a11y-hint',
    )
  })
})

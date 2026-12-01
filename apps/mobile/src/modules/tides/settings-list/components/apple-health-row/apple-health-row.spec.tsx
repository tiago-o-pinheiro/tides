import { beforeEach, describe, expect, it, vi } from 'vitest'
import { createElement } from 'react'
import TestRenderer, { act } from 'react-test-renderer'

const mocks = vi.hoisted(() => ({
  status: 'off' as 'unavailable' | 'off' | 'on' | 'denied',
  handleChange: vi.fn(async () => {}),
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
vi.mock('../../hooks/use-apple-health-toggle', () => ({
  useAppleHealthToggle: () => ({ status: mocks.status, handleChange: mocks.handleChange }),
}))
vi.mock('../settings-row', () => ({
  SettingsRow: (props: Record<string, unknown>) =>
    createElement('SettingsRow', props, props.control as never),
}))

import { AppleHealthRow } from './apple-health-row'

const ROW = {
  id: 'apple-health',
  kind: 'data-toggle' as const,
  toggleId: 'appleHealth' as const,
  labelKey: 'you.data.health.label' as const,
  promptKey: 'you.data.health.prompt' as const,
}

const render = (saving = false) => {
  let renderer!: TestRenderer.ReactTestRenderer
  act(() => {
    renderer = TestRenderer.create(
      createElement(AppleHealthRow, {
        row: ROW,
        ctx: {
          t: ((key: string) => key) as never,
          isSaving: () => saving,
          track: mocks.track,
          onOpenDetail: mocks.onOpenDetail,
        },
      }),
    )
  })
  return renderer
}

describe('[AppleHealthRow]', () => {
  beforeEach(() => {
    mocks.status = 'off'
    mocks.handleChange.mockClear()
    mocks.track.mockClear()
    mocks.onOpenDetail.mockClear()
  })

  it('Given Health is unavailable (Android, iOS 17 or no HealthKit), should render no row', () => {
    mocks.status = 'unavailable'

    expect(render().toJSON()).toBeNull()
  })

  it('Given iOS 18 with Health, should render the row off with the boundary line', () => {
    const row = render().root.findByType('SettingsRow' as never)

    expect(row.props.label).toBe('you.data.health.label')
    expect(row.props.sub).toBe('you.data.health.prompt')
    expect(row.props.accessibilityHint).toBe('you.data.health.a11y-hint')
    expect(render().root.findByType('AmbientSwitch' as never).props.on).toBe(false)
  })

  it('Given Health is on, should show the switch on', () => {
    mocks.status = 'on'

    expect(render().root.findByType('AmbientSwitch' as never).props.on).toBe(true)
  })

  it('Given access refused or revoked, should show the switch off and swap the line', () => {
    mocks.status = 'denied'
    const tree = render()

    expect(tree.root.findByType('AmbientSwitch' as never).props.on).toBe(false)
    expect(tree.root.findByType('SettingsRow' as never).props.sub).toBe('you.data.health.denied.row')
    expect(tree.root.findByType('SettingsRow' as never).props.accessibilityHint).toBe(
      'you.data.health.denied.row',
    )
  })

  it('Given the switch tapped, should track the save under the row id and pass the next value', () => {
    const tree = render()

    act(() => {
      tree.root.findByType('AmbientSwitch' as never).props.onChange(true)
    })

    expect(mocks.track).toHaveBeenCalledWith('apple-health', expect.any(Function))
    expect(mocks.handleChange).toHaveBeenCalledWith(true)
  })

  it('Given a request in flight, should hand the saving state to the switch', () => {
    expect(render(true).root.findByType('AmbientSwitch' as never).props.saving).toBe(true)
  })

  it('Given the row pressed, should open the Apple Health detail', () => {
    render().root.findByType('SettingsRow' as never).props.onPress()

    expect(mocks.onOpenDetail).toHaveBeenCalledWith({ kind: 'data-toggle', id: 'appleHealth' })
  })
})

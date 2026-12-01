import { beforeEach, describe, expect, it, vi } from 'vitest'
import { createElement, type ReactNode } from 'react'
import TestRenderer, { act } from 'react-test-renderer'

const mocks = vi.hoisted(() => ({
  status: 'off' as 'off' | 'on' | 'denied',
  handleChange: vi.fn(async () => {}),
  track: vi.fn((_key: string, task: () => Promise<unknown>) => {
    void task()
  }),
}))

vi.mock('react-native', () => ({
  View: ({ children }: { children?: ReactNode }) => createElement('View', null, children),
  StyleSheet: { create: (styles: unknown) => styles },
}))
vi.mock('@tides/ui/theme', () => ({ useTheme: () => ({ scheme: 'dark' }) }))
vi.mock('./detail.styles', () => ({ detailStylesFor: () => ({ toggleRow: {} }) }))
vi.mock('../../../../../common/widgets', () => ({
  AmbientSwitch: (props: Record<string, unknown>) => createElement('AmbientSwitch', props),
}))
vi.mock('../detail-shell', () => ({
  DetailShell: ({ children }: { children?: ReactNode }) => createElement('DetailShell', null, children),
  DetailTitle: (props: { aside: string; children?: ReactNode }) =>
    createElement('DetailTitle', { aside: props.aside }, props.children),
}))
vi.mock('../../hooks/use-apple-health-toggle', () => ({
  useAppleHealthToggle: () => ({ status: mocks.status, handleChange: mocks.handleChange }),
}))

import { AppleHealthDetail } from './apple-health-detail'
import type { SettingsDetailContext } from './settings-detail.types'

const ctx = {
  t: (key: string) => key,
  haze: { show: vi.fn(), dismissAll: vi.fn(), dedupeReset: vi.fn() },
  rowSaveState: { isSaving: () => false, track: mocks.track },
  onBack: vi.fn(),
} as unknown as SettingsDetailContext

const render = () => {
  let renderer!: TestRenderer.ReactTestRenderer
  act(() => {
    renderer = TestRenderer.create(createElement(AppleHealthDetail, { ctx }))
  })
  return renderer
}

describe('[AppleHealthDetail]', () => {
  beforeEach(() => {
    mocks.status = 'off'
    mocks.handleChange.mockClear()
  })

  it('Given Health is not refused, should explain what is added and keep the switch plain', () => {
    const tree = render()

    expect(tree.root.findByType('DetailTitle' as never).props.aside).toBe('you.data.health.aside')
    expect(tree.root.findByType('AmbientSwitch' as never).props.stateNote).toBeUndefined()
  })

  it('Given access refused or revoked, should give the full sentence with the Settings path and a spoken state note', () => {
    mocks.status = 'denied'
    const tree = render()

    expect(tree.root.findByType('DetailTitle' as never).props.aside).toBe('you.data.health.denied')
    expect(tree.root.findByType('AmbientSwitch' as never).props.on).toBe(false)
    expect(tree.root.findByType('AmbientSwitch' as never).props.stateNote).toBe('you.data.health.denied.row')
  })

  it('Given the switch turned on, should track the save under the same key as the row', () => {
    const tree = render()

    act(() => {
      tree.root.findByType('AmbientSwitch' as never).props.onChange(true)
    })

    expect(mocks.track).toHaveBeenCalledWith('apple-health', expect.any(Function))
    expect(mocks.handleChange).toHaveBeenCalledWith(true)
  })
})

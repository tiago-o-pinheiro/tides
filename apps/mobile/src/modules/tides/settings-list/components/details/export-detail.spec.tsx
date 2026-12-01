import { createElement, type ReactNode } from 'react'
import TestRenderer, { act } from 'react-test-renderer'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import type { SettingsDetailContext } from './settings-detail.types'

const mocks = vi.hoisted(() => ({
  exportMe: vi.fn(), shareExport: vi.fn(), impactAsync: vi.fn(async () => {}),
  hazeShow: vi.fn(), onBack: vi.fn(),
}))

vi.mock('@tides/ui', () => ({
  Button: (props: Record<string, unknown>) => createElement('Button', props),
}))

vi.mock('react-native', () => ({
  View: (props: { children?: ReactNode }) => createElement('View', props, props.children),
}))
vi.mock('expo-haptics', () => ({
  impactAsync: mocks.impactAsync,
  ImpactFeedbackStyle: { Light: 'light' },
}))
vi.mock('../../../../../common/components', () => ({}))
vi.mock('../../../you-edits/account-actions', () => ({ exportMe: mocks.exportMe }))
vi.mock('../../../you-edits/share-export', () => ({ shareExport: mocks.shareExport }))
vi.mock('../detail-shell', () => ({
  DetailShell: (props: { children?: ReactNode }) => createElement('DetailShell', props, props.children),
  DetailTitle: (props: { children?: ReactNode }) => createElement('DetailTitle', props, props.children),
}))
vi.mock('@tides/ui/theme', () => ({ useTheme: () => ({ scheme: 'dark' }) }))
vi.mock('./detail.styles', () => ({ detailStylesFor: () => ({ actionBlock: {} }) }))

import { ExportDetail } from './export-detail'

const payload = { entries: [{ reflection: 'private words' }] }
const ctx = {
  t: (key: string) => key,
  haze: { show: mocks.hazeShow },
  onBack: mocks.onBack,
} as unknown as SettingsDetailContext

const render = () => {
  let tree!: TestRenderer.ReactTestRenderer
  act(() => { tree = TestRenderer.create(createElement(ExportDetail, { ctx })) })
  return tree
}

const press = async (tree: TestRenderer.ReactTestRenderer) => {
  await act(async () => {
    tree.root.findByType('Button' as never).props.onPress()
    await Promise.resolve()
  })
}

describe('[ExportDetail] export result', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    mocks.exportMe.mockResolvedValue(payload)
    mocks.shareExport.mockResolvedValue(true)
  })

  it('keeps the successful export and share hand-off', async () => {
    const tree = render()
    await press(tree)

    expect(mocks.shareExport).toHaveBeenCalledWith(payload)
    expect(mocks.hazeShow).not.toHaveBeenCalled()
    expect(mocks.impactAsync).toHaveBeenCalledWith('light')
    expect(mocks.onBack).toHaveBeenCalledTimes(1)
  })

  it('shows calm feedback and stays open when the export request fails', async () => {
    mocks.exportMe.mockResolvedValue(null)
    const tree = render()
    await press(tree)

    expect(mocks.shareExport).not.toHaveBeenCalled()
    expect(mocks.hazeShow).toHaveBeenCalledOnce()
    expect(mocks.hazeShow).toHaveBeenCalledWith({
      message: 'you.data.export.failed.haze', tone: 'unmet',
      dedupeKey: 'settings.export.failed', durationMs: 3800, throttleMs: 4000,
    })
    expect(tree.root.findByType('Button' as never).props.loading).toBe(false)
    expect(mocks.onBack).not.toHaveBeenCalled()
  })

  it('shows the same feedback when writing or sharing the export fails', async () => {
    mocks.shareExport.mockResolvedValue(false)
    const tree = render()
    await press(tree)

    expect(mocks.hazeShow).toHaveBeenCalledOnce()
    expect(mocks.onBack).not.toHaveBeenCalled()
    expect(tree.root.findByType('Button' as never).props.loading).toBe(false)
  })

  it('allows a failed request to be retried successfully', async () => {
    mocks.exportMe.mockResolvedValueOnce(null).mockResolvedValueOnce(payload)
    const tree = render()
    await press(tree)
    await press(tree)

    expect(mocks.exportMe).toHaveBeenCalledTimes(2)
    expect(mocks.shareExport).toHaveBeenCalledTimes(1)
    expect(mocks.hazeShow).toHaveBeenCalledTimes(1)
    expect(mocks.onBack).toHaveBeenCalledTimes(1)
  })
})

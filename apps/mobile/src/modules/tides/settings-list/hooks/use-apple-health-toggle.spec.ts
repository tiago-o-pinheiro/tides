import { beforeEach, describe, expect, it, vi } from 'vitest'
import { createElement } from 'react'
import TestRenderer, { act } from 'react-test-renderer'

const mocks = vi.hoisted(() => ({
  toggle: vi.fn<(next: boolean) => Promise<string>>(),
  show: vi.fn(),
  announce: vi.fn(),
}))

vi.mock('react-native', () => ({
  AccessibilityInfo: { announceForAccessibility: mocks.announce },
}))
vi.mock('../../../../common/components', () => ({}))
vi.mock('../../../language', () => ({}))
vi.mock('../../../health', () => ({
  useAppleHealth: () => ({ status: 'off', toggle: mocks.toggle }),
}))

import { useAppleHealthToggle } from './use-apple-health-toggle'

const t = ((key: string) => key) as Parameters<typeof useAppleHealthToggle>[0]['t']
const haze = { show: mocks.show, dismissAll: vi.fn(), dedupeReset: vi.fn() }

const renderToggle = () => {
  let api!: ReturnType<typeof useAppleHealthToggle>
  const Probe = () => {
    api = useAppleHealthToggle({ haze, t })
    return null
  }
  act(() => {
    TestRenderer.create(createElement(Probe))
  })
  return api
}

describe('[useAppleHealthToggle]', () => {
  beforeEach(() => {
    mocks.toggle.mockReset()
    mocks.show.mockReset()
    mocks.announce.mockReset()
  })

  it('Given the switch turned on and iOS granted, should say so once', async () => {
    mocks.toggle.mockResolvedValue('on')

    await renderToggle().handleChange(true)

    expect(mocks.show).toHaveBeenCalledWith(
      expect.objectContaining({ message: 'you.data.health.toast.on', tone: 'acknowledged' }),
    )
  })

  it('Given the switch turned on and iOS refused, should stay quiet on screen and announce the refusal', async () => {
    mocks.toggle.mockResolvedValue('denied')

    await renderToggle().handleChange(true)

    expect(mocks.show).not.toHaveBeenCalled()
    expect(mocks.announce).toHaveBeenCalledWith('you.data.health.denied.row')
  })

  it('Given the switch turned on and the sheet answered nothing, should say nothing', async () => {
    mocks.toggle.mockResolvedValue('off')

    await renderToggle().handleChange(true)

    expect(mocks.show).not.toHaveBeenCalled()
    expect(mocks.announce).not.toHaveBeenCalled()
  })

  it('Given the switch turned off, should say that nothing new goes to Health', async () => {
    mocks.toggle.mockResolvedValue('off')

    await renderToggle().handleChange(false)

    expect(mocks.show).toHaveBeenCalledWith(
      expect.objectContaining({ message: 'you.data.health.toast.off' }),
    )
  })

  it('Given the request failed, should use the shared unmet haze', async () => {
    mocks.toggle.mockResolvedValue('failed')

    await renderToggle().handleChange(true)

    expect(mocks.show).toHaveBeenCalledWith(
      expect.objectContaining({ message: 'settings.save.unmet.haze', tone: 'unmet' }),
    )
  })
})

import { beforeEach, describe, expect, it, vi } from 'vitest'
import { createElement } from 'react'
import TestRenderer, { act } from 'react-test-renderer'

const mocks = vi.hoisted(() => ({
  patchMe: vi.fn(),
  show: vi.fn(),
}))

vi.mock('../../you-edits/patch-me', () => ({ patchMe: mocks.patchMe }))
vi.mock('../../../../common/components', () => ({}))
vi.mock('../../../language', () => ({}))

import { useDreamJournalToggle } from './use-dream-journal-toggle'

const t = ((key: string) => key) as Parameters<typeof useDreamJournalToggle>[0]['t']
const haze = { show: mocks.show, dismissAll: vi.fn(), dedupeReset: vi.fn() }

const renderToggle = () => {
  let handler: ((next: boolean) => Promise<void>) | undefined
  const Probe = () => {
    handler = useDreamJournalToggle({ haze, t }).handleDreamJournalChange
    return null
  }
  act(() => {
    TestRenderer.create(createElement(Probe))
  })
  return handler!
}

describe('[useDreamJournalToggle]', () => {
  beforeEach(() => {
    mocks.patchMe.mockReset().mockResolvedValue({})
    mocks.show.mockReset()
  })

  it('Given the journal switched on, should save it and say once how to bring a dream', async () => {
    await renderToggle()(true)

    expect(mocks.patchMe).toHaveBeenCalledWith({ dreamJournalEnabled: true })
    expect(mocks.show).toHaveBeenCalledTimes(1)
    expect(mocks.show).toHaveBeenCalledWith(
      expect.objectContaining({ message: 'you.data.dreams.toast.on', tone: 'acknowledged' }),
    )
  })

  it('Given the journal switched off, should save it in silence', async () => {
    await renderToggle()(false)

    expect(mocks.patchMe).toHaveBeenCalledWith({ dreamJournalEnabled: false })
    expect(mocks.show).not.toHaveBeenCalled()
  })

  it('Given the save fails, should say so gently and claim nothing about the switch', async () => {
    mocks.patchMe.mockRejectedValue(new Error('offline'))

    await renderToggle()(true)

    expect(mocks.show).toHaveBeenCalledWith(
      expect.objectContaining({ message: 'settings.save.unmet.haze', tone: 'unmet' }),
    )
    expect(mocks.show).not.toHaveBeenCalledWith(
      expect.objectContaining({ message: 'you.data.dreams.toast.on' }),
    )
  })
})

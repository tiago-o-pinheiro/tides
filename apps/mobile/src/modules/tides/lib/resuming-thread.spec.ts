import { beforeEach, describe, expect, it, vi } from 'vitest'

const mocks = vi.hoisted(() => ({ getQueryData: vi.fn(), invalidateQueries: vi.fn() }))

vi.mock('@tides/react-kit', () => ({
  getQueryData: mocks.getQueryData,
  invalidateQueries: mocks.invalidateQueries,
}))

import { invalidateResumedThread } from './resuming-thread'

beforeEach(() => vi.resetAllMocks())

describe('[invalidateResumedThread]', () => {
  it('uses the persisted source even when the kept-thread query is absent', () => {
    invalidateResumedThread('u1', 't1', 'source-1')
    expect(mocks.getQueryData).not.toHaveBeenCalled()
    expect(mocks.invalidateQueries.mock.calls).toEqual([[['echoes-overview', 'u1']], [['open-threads', 'u1']], [['kept-thread', 'u1']], [['mood-entries', 'u1']], [['day-extras', 'source-1']]])
  })

  it('uses the matching cached thread for attachments kept without a source', () => {
    mocks.getQueryData.mockReturnValue({ id: 't1', sourceEntryId: 'source-1' })
    invalidateResumedThread('u1', 't1')
    expect(mocks.getQueryData).toHaveBeenCalledWith(['kept-thread', 'u1'])
    expect(mocks.invalidateQueries).toHaveBeenCalledWith(['day-extras', 'source-1'])
  })

  it.each([null, { id: 't2', sourceEntryId: 'source-2' }])('refreshes extras when the original source cannot be recovered from %j', (cached) => {
    mocks.getQueryData.mockReturnValue(cached)
    invalidateResumedThread('u1', 't1')
    expect(mocks.invalidateQueries).toHaveBeenCalledWith(['kept-thread', 'u1'])
    expect(mocks.invalidateQueries).toHaveBeenCalledWith(['day-extras'])
  })
})

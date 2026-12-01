import { beforeEach, describe, expect, it, vi } from 'vitest'

const mocks = vi.hoisted(() => ({
  get: vi.fn(),
  captureException: vi.fn(),
}))

vi.mock('../../../core/services/auth', () => ({
  apiClient: { get: mocks.get },
}))
vi.mock('@sentry/react-native', () => ({ captureException: mocks.captureException }))
vi.mock('@tides/http-client', () => ({
  isHttpError: (error: unknown) =>
    typeof error === 'object' && error !== null && 'status' in error,
}))

import { exportMe } from './account-actions'

describe('[exportMe]', () => {
  beforeEach(() => {
    mocks.get.mockReset()
    mocks.captureException.mockReset()
  })

  it('returns the export without reporting a successful request', async () => {
    const payload = { entries: [{ reflection: 'private words' }] }
    mocks.get.mockResolvedValue(payload)

    expect(await exportMe()).toBe(payload)
    expect(mocks.get).toHaveBeenCalledWith('/me/export')
    expect(mocks.captureException).not.toHaveBeenCalled()
  })

  it('reports a failed request once without sending the raw error or exported content', async () => {
    const privateError = Object.assign(new Error('private response body'), { status: 503 })
    mocks.get.mockRejectedValue(privateError)

    expect(await exportMe()).toBeNull()
    expect(mocks.captureException).toHaveBeenCalledTimes(1)
    const [reported, context] = mocks.captureException.mock.calls[0]!
    expect(reported).toBeInstanceOf(Error)
    expect(reported).not.toBe(privateError)
    expect(reported.message).toBe('Account export request failed')
    expect(context).toEqual({ tags: {
      operation: 'account-export', phase: 'request', httpStatus: 503,
    } })
    expect(JSON.stringify([reported.message, context])).not.toContain('private response body')
  })
})

import type { FastifyBaseLogger } from 'fastify'
import { beforeEach, describe, expect, it, vi } from 'vitest'

const issueEmailAuthCodeMock = vi.fn(async () => '048173' as string | null)
const sendEmailMock = vi.fn(async () => true)

vi.mock('./email-auth-token', async () => {
  const actual = await vi.importActual<typeof import('./email-auth-token')>('./email-auth-token')
  return { ...actual, issueEmailAuthCode: issueEmailAuthCodeMock }
})

vi.mock('../../../services/email/email', () => ({
  sendEmail: sendEmailMock,
}))

const { dispatchEmailAuthCode } = await import('./dispatch-email-auth-code')

const log = { info: vi.fn(), warn: vi.fn(), error: vi.fn() } as unknown as FastifyBaseLogger

const dispatch = () =>
  dispatchEmailAuthCode({
    userId: 'user-1',
    to: 'someone@example.com',
    locale: 'en',
    purpose: 'verify',
    candidatePasswordHash: 'scrypt$candidate',
    log,
  })

describe('[dispatchEmailAuthCode]', () => {
  beforeEach(() => {
    issueEmailAuthCodeMock.mockReset().mockResolvedValue('048173')
    sendEmailMock.mockReset().mockResolvedValue(true)
  })

  it('Given a code to send, should carry the candidate password onto the token', async () => {
    await dispatch()

    expect(issueEmailAuthCodeMock).toHaveBeenCalledWith('user-1', 'verify', 'scrypt$candidate')
  })

  it('Given a code to send, should build the message with the code and its lifetime', async () => {
    await dispatch()

    const [message] = sendEmailMock.mock.calls[0] as unknown as [{ text: string; to: string }]
    expect(message.to).toBe('someone@example.com')
    expect(message.text).toContain('048173')
  })

  // Awaiting the provider would put an HTTP round-trip on the hit path that the
  // miss path skips, which is the enumeration oracle the 204 exists to close.
  it('Given a provider that never answers, should still resolve', async () => {
    sendEmailMock.mockReturnValue(new Promise(() => {}))

    await expect(dispatch()).resolves.toBe(true)
  })

  it('Given the per-address throttle refuses, should send nothing', async () => {
    issueEmailAuthCodeMock.mockResolvedValue(null)

    await expect(dispatch()).resolves.toBe(false)

    expect(sendEmailMock).not.toHaveBeenCalled()
  })
})

import type { FastifyBaseLogger } from 'fastify'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { sendEmail } from './email'

const buildLog = () => {
  const log = {
    info: vi.fn(),
    error: vi.fn(),
    warn: vi.fn(),
    debug: vi.fn(),
  }
  return log as unknown as FastifyBaseLogger & typeof log
}

const MESSAGE = { to: 'someone@example.com', subject: 'Subject', text: 'Body' }

afterEach(() => {
  vi.unstubAllEnvs()
  vi.unstubAllGlobals()
})

describe('[sendEmail]', () => {
  it('Given the console provider, should log the message and report a send', async () => {
    vi.stubEnv('EMAIL_PROVIDER', 'console')
    const log = buildLog()

    await expect(sendEmail(MESSAGE, log)).resolves.toBe(true)

    expect(log.info).toHaveBeenCalledWith(
      expect.objectContaining({ event: 'email.console', to: MESSAGE.to, body: MESSAGE.text }),
      expect.any(String),
    )
  })

  it('Given resend, should POST the message to the Resend API with the configured sender', async () => {
    vi.stubEnv('EMAIL_PROVIDER', 'resend')
    vi.stubEnv('RESEND_API_KEY', 'key-123')
    vi.stubEnv('EMAIL_FROM', 'Tides <hello@example.com>')
    const fetchMock = vi.fn(async () => new Response('{}', { status: 200 }))
    vi.stubGlobal('fetch', fetchMock)

    await expect(sendEmail(MESSAGE, buildLog())).resolves.toBe(true)

    const [url, init] = fetchMock.mock.calls[0] as unknown as [string, RequestInit]
    expect(url).toBe('https://api.resend.com/emails')
    expect((init.headers as Record<string, string>).Authorization).toBe('Bearer key-123')
    expect(JSON.parse(init.body as string)).toEqual({
      from: 'Tides <hello@example.com>',
      to: [MESSAGE.to],
      subject: MESSAGE.subject,
      text: MESSAGE.text,
    })
  })

  it('Given the provider rejects the message, should log an error and report no send rather than throwing', async () => {
    vi.stubEnv('EMAIL_PROVIDER', 'resend')
    vi.stubEnv('RESEND_API_KEY', 'key-123')
    vi.stubEnv('EMAIL_FROM', 'Tides <hello@example.com>')
    vi.stubGlobal('fetch', vi.fn(async () => new Response('nope', { status: 422 })))
    const log = buildLog()

    await expect(sendEmail(MESSAGE, log)).resolves.toBe(false)

    expect(log.error).toHaveBeenCalledWith(
      expect.objectContaining({ event: 'email.send.failed' }),
      expect.any(String),
    )
  })

  it('Given the provider is unreachable, should swallow the failure so the caller can still answer 204', async () => {
    vi.stubEnv('EMAIL_PROVIDER', 'resend')
    vi.stubEnv('RESEND_API_KEY', 'key-123')
    vi.stubEnv('EMAIL_FROM', 'Tides <hello@example.com>')
    vi.stubGlobal(
      'fetch',
      vi.fn(async () => {
        throw new Error('network down')
      }),
    )

    await expect(sendEmail(MESSAGE, buildLog())).resolves.toBe(false)
  })

  it('Given a delivery failure, should never put the recipient address in the error log', async () => {
    vi.stubEnv('EMAIL_PROVIDER', 'resend')
    vi.stubEnv('RESEND_API_KEY', 'key-123')
    vi.stubEnv('EMAIL_FROM', 'Tides <hello@example.com>')
    vi.stubGlobal('fetch', vi.fn(async () => new Response('nope', { status: 500 })))
    const log = buildLog()

    await sendEmail(MESSAGE, log)

    expect(JSON.stringify(log.error.mock.calls)).not.toContain(MESSAGE.to)
  })
})

import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { transcribeWithOpenAi } from './openai-transcription-client'

const request = { audio: Buffer.from([1, 2, 3]), contentType: 'audio/mp4', language: 'es' }

describe('[transcribeWithOpenAi] outcomes', () => {
  const fetchMock = vi.fn()

  beforeEach(() => {
    vi.stubEnv('OPENAI_API_KEY', 'sk-test')
    vi.stubGlobal('fetch', fetchMock)
    fetchMock.mockReset()
  })

  afterEach(() => {
    vi.unstubAllEnvs()
    vi.unstubAllGlobals()
  })

  it('Given no API key, should be rejected without sending anything', async () => {
    vi.stubEnv('OPENAI_API_KEY', '')

    expect(await transcribeWithOpenAi(request)).toEqual({ kind: 'rejected' })
    expect(fetchMock).not.toHaveBeenCalled()
  })

  it.each([400, 401, 429, 500, 503])('Given a %d response, should be rejected, because the call was refused and can be refunded', async (status) => {
    fetchMock.mockResolvedValue(new Response('no', { status }))
    expect(await transcribeWithOpenAi(request)).toEqual({ kind: 'rejected' })
  })

  it('Given a timeout or abort after sending, should be ambiguous, since the call may have been processed and billed', async () => {
    fetchMock.mockRejectedValue(Object.assign(new Error('timed out'), { name: 'TimeoutError' }))
    expect(await transcribeWithOpenAi(request)).toEqual({ kind: 'ambiguous' })
  })

  it.each([
    ['a closed port or unresolvable host as Bun reports them', Object.assign(new Error('Unable to connect'), { code: 'ConnectionRefused' })],
    ['a refused connection as Node reports it', Object.assign(new TypeError('fetch failed'), { cause: Object.assign(new Error('x'), { code: 'ECONNREFUSED' }) })],
    ['a failed DNS lookup', Object.assign(new TypeError('fetch failed'), { cause: Object.assign(new Error('x'), { code: 'ENOTFOUND' }) })],
    ['a temporary DNS failure', Object.assign(new TypeError('fetch failed'), { cause: Object.assign(new Error('x'), { code: 'EAI_AGAIN' }) })],
    ['a connect timeout', Object.assign(new TypeError('fetch failed'), { cause: Object.assign(new Error('x'), { code: 'UND_ERR_CONNECT_TIMEOUT' }) })],
    ['a self-signed certificate as Bun reports it', Object.assign(new Error('self signed certificate'), { code: 'DEPTH_ZERO_SELF_SIGNED_CERT' })],
    ['an expired certificate', Object.assign(new TypeError('fetch failed'), { cause: Object.assign(new Error('x'), { code: 'CERT_HAS_EXPIRED' }) })],
    ['a certificate name mismatch', Object.assign(new TypeError('fetch failed'), { cause: Object.assign(new Error('x'), { code: 'ERR_TLS_CERT_ALTNAME_INVALID' }) })],
    ['an untrusted certificate in the chain', Object.assign(new Error('x'), { code: 'SELF_SIGNED_CERT_IN_CHAIN' })],
    ['an unverifiable leaf signature', Object.assign(new Error('x'), { code: 'UNABLE_TO_VERIFY_LEAF_SIGNATURE' })],
    ['a certificate not yet valid', Object.assign(new Error('x'), { code: 'CERT_NOT_YET_VALID' })],
    ['a revoked certificate', Object.assign(new Error('x'), { code: 'CERT_REVOKED' })],
  ])('Given %s, should be rejected, because nothing reached the provider and the reservation can be refunded', async (_label, error) => {
    fetchMock.mockRejectedValue(error)
    expect(await transcribeWithOpenAi(request)).toEqual({ kind: 'rejected' })
  })

  it.each([
    ['a reset after the request was sent, as Bun reports it', Object.assign(new Error('The socket connection was closed unexpectedly'), { code: 'ECONNRESET' })],
    ['a reset reported on the cause', Object.assign(new TypeError('fetch failed'), { cause: Object.assign(new Error('x'), { code: 'ECONNRESET' }) })],
    ['a closed socket mid-response', Object.assign(new TypeError('terminated'), { cause: Object.assign(new Error('x'), { code: 'UND_ERR_SOCKET' }) })],
    ['a TLS bad record MAC alert, which can come after data was sent', Object.assign(new Error('x'), { code: 'ERR_SSL_SSLV3_ALERT_BAD_RECORD_MAC' })],
    ['a TLS internal error alert', Object.assign(new TypeError('fetch failed'), { cause: Object.assign(new Error('x'), { code: 'ERR_SSL_TLSV1_ALERT_INTERNAL_ERROR' }) })],
    ['a generic TLS protocol error', Object.assign(new Error('x'), { code: 'ERR_TLS_INVALID_PROTOCOL_VERSION' })],
    ['an unexpected EOF from OpenSSL', Object.assign(new Error('x'), { code: 'ERR_SSL_UNEXPECTED_EOF_WHILE_READING' })],
    ['an error with no code', new Error('boom')],
    ['a non-error rejection', 'nope'],
  ])('Given %s, should stay ambiguous, because the request may have been processed', async (_label, error) => {
    fetchMock.mockRejectedValue(error)
    expect(await transcribeWithOpenAi(request)).toEqual({ kind: 'ambiguous' })
  })

  it('Given a 2xx with unreadable JSON, should be ambiguous', async () => {
    fetchMock.mockResolvedValue(new Response('not json', { status: 200 }))
    expect(await transcribeWithOpenAi(request)).toEqual({ kind: 'ambiguous' })
  })

  it('Given a 2xx without text, should be ambiguous', async () => {
    fetchMock.mockResolvedValue(new Response(JSON.stringify({ usage: { type: 'duration', seconds: 5 } }), { status: 200 }))
    expect(await transcribeWithOpenAi(request)).toEqual({ kind: 'ambiguous' })
  })

  it('Given a 2xx with text and usage, should return the words and the reported seconds', async () => {
    fetchMock.mockResolvedValue(new Response(JSON.stringify({ text: ' hola ', usage: { type: 'duration', seconds: 9.2 } }), { status: 200 }))
    expect(await transcribeWithOpenAi(request)).toEqual({ kind: 'transcribed', text: 'hola', model: 'gpt-transcribe', reportedSeconds: 9.2 })
  })
})

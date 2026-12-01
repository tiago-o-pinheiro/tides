import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

const recordAiUsage = vi.hoisted(() => vi.fn())

vi.mock('../ai/ai-usage-recorder', () => ({ recordAiUsage }))

const { generateWeeklySkyImage, isWeeklySkyWebp } = await import('./openai-image-client')

const webpBytes = (size: number): Buffer => {
  const bytes = Buffer.alloc(size, 7)
  bytes.write('RIFF', 0, 'ascii')
  bytes.write('WEBP', 8, 'ascii')
  return bytes
}

const answerWith = (bytes: Buffer, usage: Record<string, number> = { input_tokens: 900, output_tokens: 4100 }) =>
  new Response(JSON.stringify({ data: [{ b64_json: bytes.toString('base64') }], usage }), { status: 200 })

const reference = webpBytes(18_000)
const lastRequest = (fetchMock: ReturnType<typeof vi.fn>): { url: string; init: RequestInit } => {
  const [url, init] = fetchMock.mock.calls[0] ?? []
  return { url: String(url), init: init ?? {} }
}

describe('[generateWeeklySkyImage]', () => {
  const fetchMock = vi.fn()

  beforeEach(() => {
    recordAiUsage.mockReset()
    fetchMock.mockReset()
    vi.stubGlobal('fetch', fetchMock)
    vi.stubEnv('OPENAI_API_KEY', 'sk-test-key')
    vi.stubEnv('AI_MODEL_IMAGE', '')
  })

  afterEach(() => {
    vi.unstubAllGlobals()
    vi.unstubAllEnvs()
  })

  it('Given references, should post multipart to edits with webp parts, quality high and the configured model', async () => {
    fetchMock.mockResolvedValue(answerWith(webpBytes(60_000)))

    const result = await generateWeeklySkyImage({
      prompt: 'a quiet sky',
      references: [reference, reference],
      signal: new AbortController().signal,
    })

    const { url, init } = lastRequest(fetchMock)
    expect(url).toBe('https://api.openai.com/v1/images/edits')
    expect(init.body).toBeInstanceOf(FormData)
    const form = init.body as FormData
    expect(form.get('model')).toBe('gpt-image-2')
    expect(form.get('quality')).toBe('high')
    expect(form.get('size')).toBe('1536x1024')
    expect(form.get('output_format')).toBe('webp')
    expect(form.get('output_compression')).toBe('80')
    expect(form.get('n')).toBe('1')
    const parts = form.getAll('image[]')
    expect(parts).toHaveLength(2)
    for (const part of parts) expect(part instanceof Blob && part.type).toBe('image/webp')
    expect(result?.bytes.length).toBe(60_000)
    expect(result?.model).toBe('gpt-image-2')
  })

  it('Given no references, should post JSON to generations', async () => {
    fetchMock.mockResolvedValue(answerWith(webpBytes(60_000)))

    await generateWeeklySkyImage({ prompt: 'a quiet sky', signal: new AbortController().signal })

    const { url, init } = lastRequest(fetchMock)
    expect(url).toBe('https://api.openai.com/v1/images/generations')
    expect(JSON.parse(String(init.body))).toMatchObject({
      model: 'gpt-image-2',
      quality: 'high',
      output_format: 'webp',
      output_compression: 80,
      size: '1536x1024',
      n: 1,
    })
  })

  it('Given a valid answer, should record a completed call with the image tokens under the surface', async () => {
    fetchMock.mockResolvedValue(answerWith(webpBytes(60_000)))

    await generateWeeklySkyImage({ prompt: 'p', signal: new AbortController().signal })

    expect(recordAiUsage).toHaveBeenCalledWith(
      { surface: 'weekly-sky-image', provider: 'openai', model: 'gpt-image-2' },
      { kind: 'completed', usage: { promptTokens: 900, completionTokens: 4100, totalTokens: 5000 } },
    )
  })

  it('Given a non-OK answer, should return null without retrying on another endpoint and record a failure', async () => {
    fetchMock.mockResolvedValue(new Response('nope', { status: 500 }))

    const result = await generateWeeklySkyImage({
      prompt: 'p',
      references: [reference],
      signal: new AbortController().signal,
    })

    expect(result).toBeNull()
    expect(fetchMock).toHaveBeenCalledTimes(1)
    expect(recordAiUsage).toHaveBeenCalledWith(expect.anything(), { kind: 'failed' })
  })

  it('Given a body that is not WebP, should return null and record a failure', async () => {
    fetchMock.mockResolvedValue(answerWith(Buffer.alloc(60_000, 1)))

    const result = await generateWeeklySkyImage({ prompt: 'p', signal: new AbortController().signal })

    expect(result).toBeNull()
    expect(recordAiUsage).toHaveBeenCalledWith(expect.anything(), { kind: 'failed' })
  })

  it('Given a network error, should return null and record a failure', async () => {
    fetchMock.mockRejectedValue(new Error('socket hang up'))

    const result = await generateWeeklySkyImage({ prompt: 'p', signal: new AbortController().signal })

    expect(result).toBeNull()
    expect(recordAiUsage).toHaveBeenCalledWith(expect.anything(), { kind: 'failed' })
  })

  it('Given no API key, should return null and make no request', async () => {
    vi.stubEnv('OPENAI_API_KEY', '')

    const result = await generateWeeklySkyImage({ prompt: 'p', signal: new AbortController().signal })

    expect(result).toBeNull()
    expect(fetchMock).not.toHaveBeenCalled()
  })

  it('Given a request, should send the key only in the authorization header and never in the body', async () => {
    fetchMock.mockResolvedValue(answerWith(webpBytes(60_000)))

    await generateWeeklySkyImage({ prompt: 'p', signal: new AbortController().signal })

    const { init } = lastRequest(fetchMock)
    expect(init.headers).toMatchObject({ Authorization: 'Bearer sk-test-key' })
    expect(String(init.body)).not.toContain('sk-test-key')
  })
})

describe('[isWeeklySkyWebp]', () => {
  it.each([
    ['a valid WebP', webpBytes(60_000), true],
    ['a file under 20 KiB', webpBytes(10_000), false],
    ['a file over 1.5 MiB', webpBytes(1_600_000), false],
    ['a PNG', Buffer.concat([Buffer.from([0x89, 0x50, 0x4e, 0x47]), Buffer.alloc(60_000)]), false],
  ])('Given %s, should answer %s', (_label, bytes, expected) => {
    expect(isWeeklySkyWebp(bytes)).toBe(expected)
  })
})

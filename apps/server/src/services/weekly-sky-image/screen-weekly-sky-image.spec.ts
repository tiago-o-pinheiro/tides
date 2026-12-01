import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

const recordAiUsage = vi.hoisted(() => vi.fn())

vi.mock('../ai/ai-usage-recorder', () => ({ recordAiUsage }))

const { screenWeeklySkyImage } = await import('./screen-weekly-sky-image')

const chatAnswer = (content: string) =>
  new Response(
    JSON.stringify({
      choices: [{ message: { content } }],
      usage: { prompt_tokens: 1200, completion_tokens: 8, total_tokens: 1208 },
    }),
    { status: 200 },
  )

const image = Buffer.from('webp-bytes')

describe('[screenWeeklySkyImage]', () => {
  const fetchMock = vi.fn()

  beforeEach(() => {
    recordAiUsage.mockReset()
    fetchMock.mockReset()
    vi.stubGlobal('fetch', fetchMock)
    vi.stubEnv('OPENAI_API_KEY', 'sk-test-key')
    vi.stubEnv('AI_MODEL_VERIFY', 'gpt-5.4-mini')
    vi.stubEnv('WEEKLY_SKY_IMAGE_SCREEN', '')
  })

  afterEach(() => {
    vi.unstubAllGlobals()
    vi.unstubAllEnvs()
  })

  it('Given the screen disabled, should skip and make no call', async () => {
    vi.stubEnv('WEEKLY_SKY_IMAGE_SCREEN', 'off')

    const verdict = await screenWeeklySkyImage(image, new AbortController().signal)

    expect(verdict).toBe('skipped')
    expect(fetchMock).not.toHaveBeenCalled()
    expect(recordAiUsage).not.toHaveBeenCalled()
  })

  it('Given no violations listed, should answer clean, send a base64 data URL on the verify model and record usage', async () => {
    fetchMock.mockResolvedValue(chatAnswer('{"violations": []}'))

    const verdict = await screenWeeklySkyImage(image, new AbortController().signal)

    expect(verdict).toBe('clean')
    const body = JSON.parse(String(fetchMock.mock.calls[0]?.[1]?.body))
    expect(body.model).toBe('gpt-5.4-mini')
    expect(JSON.stringify(body.messages)).toContain(
      `data:image/webp;base64,${image.toString('base64')}`,
    )
    expect(recordAiUsage).toHaveBeenCalledWith(
      { surface: 'weekly-sky-image-screen', provider: 'openai', model: 'gpt-5.4-mini' },
      { kind: 'completed', usage: { promptTokens: 1200, completionTokens: 8, totalTokens: 1208 } },
    )
  })

  it('Given a violation listed, should answer violation', async () => {
    fetchMock.mockResolvedValue(chatAnswer('{"violations": ["moon"]}'))

    expect(await screenWeeklySkyImage(image, new AbortController().signal)).toBe('violation')
  })

  it.each([['not json'], ['{"other": 1}'], ['{"violations": "moon"}']])(
    'Given the unparsable answer %j, should answer unavailable',
    async (content) => {
      fetchMock.mockResolvedValue(chatAnswer(content))

      expect(await screenWeeklySkyImage(image, new AbortController().signal)).toBe('unavailable')
    },
  )

  it('Given a non-OK answer, should answer unavailable and record a failure', async () => {
    fetchMock.mockResolvedValue(new Response('no', { status: 500 }))

    expect(await screenWeeklySkyImage(image, new AbortController().signal)).toBe('unavailable')
    expect(recordAiUsage).toHaveBeenCalledWith(expect.anything(), { kind: 'failed' })
  })

  it('Given a network error, should answer unavailable and record a failure', async () => {
    fetchMock.mockRejectedValue(new Error('boom'))

    expect(await screenWeeklySkyImage(image, new AbortController().signal)).toBe('unavailable')
    expect(recordAiUsage).toHaveBeenCalledWith(expect.anything(), { kind: 'failed' })
  })
})

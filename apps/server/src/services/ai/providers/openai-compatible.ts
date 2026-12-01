import { RateLimitedError } from '../errors'
import type { AiCompletionUsage, AiProviderAdapter } from './types'

type ChatCompletionUsage = {
  prompt_tokens?: number
  completion_tokens?: number
  total_tokens?: number
}

type ChatCompletionResponse = {
  choices?: Array<{ message?: { content?: string } }>
  usage?: ChatCompletionUsage
}

const readUsage = (usage: ChatCompletionUsage | undefined): AiCompletionUsage | null =>
  usage
    ? {
        promptTokens: usage.prompt_tokens ?? null,
        completionTokens: usage.completion_tokens ?? null,
        totalTokens: usage.total_tokens ?? null,
      }
    : null

const REASONING_MODEL = /^(?:openai\/)?(?:gpt-5|o\d)/

const SAMPLING_TEMPERATURE = 0.6
const REASONING_EFFORT = 'low'

const samplingFor = (model: string, temperature: number | undefined): Record<string, unknown> =>
  REASONING_MODEL.test(model)
    ? { reasoning_effort: REASONING_EFFORT }
    : { temperature: temperature ?? SAMPLING_TEMPERATURE }

export const openAiCompatibleAdapter: AiProviderAdapter = {
  complete: async ({ baseUrl, apiKey, model, system, user, signal, temperature }) => {
    const res = await fetch(`${baseUrl}/chat/completions`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${apiKey}`,
      },
      body: JSON.stringify({
        model,
        messages: [
          { role: 'system', content: system },
          { role: 'user', content: user },
        ],
        response_format: { type: 'json_object' },
        ...samplingFor(model, temperature),
      }),
      signal,
    })

    if (res.status === 429) throw new RateLimitedError()
    if (!res.ok) return { kind: 'failed', status: res.status }
    const data = (await res.json()) as ChatCompletionResponse
    return {
      kind: 'completed',
      text: data.choices?.[0]?.message?.content ?? null,
      usage: readUsage(data.usage),
    }
  },
}

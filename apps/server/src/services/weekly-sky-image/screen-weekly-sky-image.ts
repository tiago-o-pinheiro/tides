import { recordAiUsage, type AiUsageCall } from '../ai/ai-usage-recorder'
import { aiSettings } from '../ai/config'
import { weeklySkyImageConfig } from './weekly-sky-image-config'

export const WEEKLY_SKY_IMAGE_SCREEN_SURFACE = 'weekly-sky-image-screen'

const OPENAI_CHAT_URL = 'https://api.openai.com/v1/chat/completions'
const REASONING_MODEL = /^(?:openai\/)?(?:gpt-5|o\d)/

const SCREEN_INSTRUCTIONS =
  'You check one generated night-sky illustration. Answer with strict JSON only: {"violations": string[]} listing each of the following that you actually see, using these exact words: moon, disc, sun, glyph, text, person, animal, purple. Use an empty array if none. Dunes, stars, thin lines and warm rim light on the dunes are expected and are not violations.'

export type WeeklySkyScreenVerdict = 'clean' | 'violation' | 'unavailable' | 'skipped'

const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === 'object' && value !== null

const tokenCount = (value: unknown): number | null => (typeof value === 'number' ? value : null)

const readViolation = (content: unknown): boolean | null => {
  if (typeof content !== 'string') return null
  try {
    const parsed: unknown = JSON.parse(content)
    return isRecord(parsed) && Array.isArray(parsed['violations'])
      ? parsed['violations'].length > 0
      : null
  } catch {
    return null
  }
}

export const screenWeeklySkyImage = async (
  bytes: Buffer,
  signal: AbortSignal,
): Promise<WeeklySkyScreenVerdict> => {
  if (!weeklySkyImageConfig.screenEnabled()) return 'skipped'
  const apiKey = weeklySkyImageConfig.imageApiKey()
  const model = aiSettings().models.verify
  if (apiKey === null || model === null) return 'unavailable'

  const usageCall: AiUsageCall = {
    surface: WEEKLY_SKY_IMAGE_SCREEN_SURFACE,
    provider: 'openai',
    model,
  }
  try {
    const res = await fetch(OPENAI_CHAT_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${apiKey}` },
      body: JSON.stringify({
        model,
        messages: [
          { role: 'system', content: SCREEN_INSTRUCTIONS },
          {
            role: 'user',
            content: [
              { type: 'text', text: 'Check this image.' },
              {
                type: 'image_url',
                image_url: { url: `data:image/webp;base64,${bytes.toString('base64')}` },
              },
            ],
          },
        ],
        response_format: { type: 'json_object' },
        ...(REASONING_MODEL.test(model) ? { reasoning_effort: 'low' } : { temperature: 0 }),
      }),
      signal,
    })
    if (!res.ok) {
      recordAiUsage(usageCall, { kind: 'failed' })
      return 'unavailable'
    }
    const body: unknown = await res.json()
    const root = isRecord(body) ? body : {}
    const choice = Array.isArray(root['choices']) ? root['choices'][0] : undefined
    const message = isRecord(choice) ? choice['message'] : undefined
    const violation = readViolation(isRecord(message) ? message['content'] : undefined)
    const usage = isRecord(root['usage']) ? root['usage'] : {}
    recordAiUsage(usageCall, {
      kind: 'completed',
      usage: {
        promptTokens: tokenCount(usage['prompt_tokens']),
        completionTokens: tokenCount(usage['completion_tokens']),
        totalTokens: tokenCount(usage['total_tokens']),
      },
    })
    if (violation === null) return 'unavailable'
    return violation ? 'violation' : 'clean'
  } catch {
    recordAiUsage(usageCall, { kind: 'failed' })
    return 'unavailable'
  }
}

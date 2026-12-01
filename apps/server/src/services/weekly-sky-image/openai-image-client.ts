import { recordAiUsage, type AiUsageCall } from '../ai/ai-usage-recorder'
import { weeklySkyImageConfig } from './weekly-sky-image-config'

export const WEEKLY_SKY_IMAGE_SURFACE = 'weekly-sky-image'
export const WEEKLY_SKY_IMAGE_TIMEOUT_MS = 150_000

const OPENAI_IMAGES_URL = 'https://api.openai.com/v1/images'
const IMAGE_SIZE = '1536x1024'
const IMAGE_QUALITY = 'high'
const IMAGE_FORMAT = 'webp'
const IMAGE_COMPRESSION = '80'
const MIN_IMAGE_BYTES = 20 * 1024
const MAX_IMAGE_BYTES = 1.5 * 1024 * 1024

type ImageAnswer = { encoded: string | null; inputTokens: number | null; outputTokens: number | null }

const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === 'object' && value !== null

const tokenCount = (value: unknown): number | null => (typeof value === 'number' ? value : null)

const readAnswer = (body: unknown): ImageAnswer => {
  const root = isRecord(body) ? body : {}
  const first = Array.isArray(root['data']) ? root['data'][0] : undefined
  const encoded = isRecord(first) && typeof first['b64_json'] === 'string' ? first['b64_json'] : null
  const usage = isRecord(root['usage']) ? root['usage'] : {}
  return { encoded, inputTokens: tokenCount(usage['input_tokens']), outputTokens: tokenCount(usage['output_tokens']) }
}

export type GenerateWeeklySkyImageInput = {
  prompt: string
  references?: readonly Buffer[]
  signal: AbortSignal
}

export type GeneratedWeeklySkyImage = {
  bytes: Buffer
  model: string
  inputTokens: number | null
  outputTokens: number | null
}

export const isWeeklySkyWebp = (bytes: Buffer): boolean =>
  bytes.length >= MIN_IMAGE_BYTES &&
  bytes.length <= MAX_IMAGE_BYTES &&
  bytes.subarray(0, 4).toString('ascii') === 'RIFF' &&
  bytes.subarray(8, 12).toString('ascii') === 'WEBP'

const editsRequestOf = (
  model: string,
  prompt: string,
  references: readonly Buffer[],
): { path: string; body: FormData | string; headers: Record<string, string> } => {
  if (references.length === 0) {
    return {
      path: 'generations',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        model,
        prompt,
        size: IMAGE_SIZE,
        quality: IMAGE_QUALITY,
        output_format: IMAGE_FORMAT,
        output_compression: Number(IMAGE_COMPRESSION),
        n: 1,
      }),
    }
  }
  const form = new FormData()
  form.append('model', model)
  form.append('prompt', prompt)
  form.append('size', IMAGE_SIZE)
  form.append('quality', IMAGE_QUALITY)
  form.append('output_format', IMAGE_FORMAT)
  form.append('output_compression', IMAGE_COMPRESSION)
  form.append('n', '1')
  references.forEach((reference, index) => {
    form.append('image[]', new Blob([new Uint8Array(reference)], { type: 'image/webp' }), `ref-${index + 1}.webp`)
  })
  return { path: 'edits', headers: {}, body: form }
}

export const generateWeeklySkyImage = async (
  input: GenerateWeeklySkyImageInput,
): Promise<GeneratedWeeklySkyImage | null> => {
  const apiKey = weeklySkyImageConfig.imageApiKey()
  if (apiKey === null) return null

  const model = weeklySkyImageConfig.model()
  const usageCall: AiUsageCall = { surface: WEEKLY_SKY_IMAGE_SURFACE, provider: 'openai', model }
  const timeout = AbortSignal.timeout(WEEKLY_SKY_IMAGE_TIMEOUT_MS)
  const request = editsRequestOf(model, input.prompt, input.references ?? [])

  try {
    const res = await fetch(`${OPENAI_IMAGES_URL}/${request.path}`, {
      method: 'POST',
      headers: { Authorization: `Bearer ${apiKey}`, ...request.headers },
      body: request.body,
      signal: AbortSignal.any([input.signal, timeout]),
    })
    if (!res.ok) {
      recordAiUsage(usageCall, { kind: 'failed' })
      return null
    }
    const { encoded, inputTokens, outputTokens } = readAnswer(await res.json())
    const bytes = encoded === null ? null : Buffer.from(encoded, 'base64')
    if (bytes === null || !isWeeklySkyWebp(bytes)) {
      recordAiUsage(usageCall, { kind: 'failed' })
      return null
    }
    recordAiUsage(usageCall, {
      kind: 'completed',
      usage: {
        promptTokens: inputTokens,
        completionTokens: outputTokens,
        totalTokens: inputTokens !== null && outputTokens !== null ? inputTokens + outputTokens : null,
      },
    })
    return { bytes, model, inputTokens, outputTokens }
  } catch {
    recordAiUsage(usageCall, { kind: 'failed' })
    return null
  }
}

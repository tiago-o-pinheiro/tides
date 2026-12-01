export type AiCompletionUsage = {
  promptTokens: number | null
  completionTokens: number | null
  totalTokens: number | null
}

export type AiCompletionRequest = {
  baseUrl: string
  apiKey: string
  model: string
  system: string
  user: string
  signal: AbortSignal
  temperature?: number
}

export type AiCompletion =
  | { kind: 'completed'; text: string | null; usage: AiCompletionUsage | null }
  | { kind: 'failed'; status: number }

export type AiProviderAdapter = {
  complete: (request: AiCompletionRequest) => Promise<AiCompletion>
}

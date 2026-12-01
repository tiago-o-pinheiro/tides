export const PRICES_AS_OF = '2026-10-19'

export const SPEND_BASIS = 'list-price-without-cache-discount'

export type AiModelPrice = {
  inputPerMillionUsd: number
  outputPerMillionUsd: number
  audioPerMinuteUsd?: number
}

export const AI_MODEL_PRICES: ReadonlyMap<string, AiModelPrice> = new Map([
  ['gpt-4.1-mini', { inputPerMillionUsd: 0.4, outputPerMillionUsd: 1.6 }],
  ['gpt-4.1', { inputPerMillionUsd: 2, outputPerMillionUsd: 8 }],
  ['gpt-5.4', { inputPerMillionUsd: 2.5, outputPerMillionUsd: 15 }],
  ['gpt-5.4-mini', { inputPerMillionUsd: 0.75, outputPerMillionUsd: 4.5 }],
  ['gpt-4o-mini', { inputPerMillionUsd: 0.15, outputPerMillionUsd: 0.6 }],
  ['gpt-transcribe', { inputPerMillionUsd: 0, outputPerMillionUsd: 0, audioPerMinuteUsd: 0.0045 }],
])

const USD_DECIMALS = 1_000_000

export const roundUsd = (usd: number): number => Math.round(usd * USD_DECIMALS) / USD_DECIMALS

export const spendUsd = (
  model: string,
  promptTokens: number,
  completionTokens: number,
  audioSeconds = 0,
): number | null => {
  const price = AI_MODEL_PRICES.get(model)
  if (price === undefined) return null
  const tokenSpend =
    (promptTokens * price.inputPerMillionUsd + completionTokens * price.outputPerMillionUsd) / 1_000_000
  const audioSpend = ((price.audioPerMinuteUsd ?? 0) * audioSeconds) / 60
  return roundUsd(tokenSpend + audioSpend)
}

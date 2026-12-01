import type { WeeklyHoroscopeDigest } from '@tides/insights'
import type { SupportedLocale } from '@tides/translations'
import type { AiInsightResult } from './parse-ai-json'

/**
 * Last-resort horoscope when the model returns nothing usable or keeps failing
 * validation. It is deliberately COLLECTIVE and geometry-free — it makes no
 * natal claim, so it is safe at every tier and can never itself hallucinate the
 * chart. Same shape as `canned-fallback.ts` / `mindset-fallback.ts`: a small
 * per-locale table, invitation voice, ending on an open wondering.
 *
 * TODO(translator-*): a native voice pass may deepen these four; they are the
 * honest floor, not the finished register.
 */
const COLLECTIVE: Record<SupportedLocale, AiInsightResult> = {
  en: {
    title: 'This week, one day at a time',
    body: "You can take this week one day at a time, without preparing for anything in particular. If some days are quiet, they do not need a special meaning. You can let them be ordinary and go at your own pace. What feels like enough this week?",
  },
  es: {
    title: 'Esta semana, día a día',
    body: 'Esta semana puedes ir día a día, sin prepararte para nada en particular. Si hay días tranquilos, no hace falta llenarlos ni buscarles un significado. Puedes dejar que sean días corrientes y seguir a tu ritmo. ¿Hay algo que ya te resulte suficiente esta semana?',
  },
  'pt-br': {
    title: 'Esta semana, dia após dia',
    body: 'Você pode viver esta semana um dia de cada vez, sem precisar se preparar para algo específico. Se houver dias tranquilos, eles não precisam de um significado especial. Você pode seguir no seu ritmo. O que já parece suficiente para você nesta semana?',
  },
}

export type CannedHoroscopeFallbackInput = {
  locale: SupportedLocale
  digest: WeeklyHoroscopeDigest
}

export const buildCannedHoroscopeFallback = (
  input: CannedHoroscopeFallbackInput,
): AiInsightResult => COLLECTIVE[input.locale]

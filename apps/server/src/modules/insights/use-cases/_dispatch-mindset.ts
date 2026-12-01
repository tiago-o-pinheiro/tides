import type { FastifyBaseLogger } from 'fastify'
import type { Prisma } from '@prisma/client'
import type { SupportedLocale } from '@tides/translations'
import type { MindsetTokens } from '@tides/insights'
import { getMindset } from '../../../services/ai/get-mindset'
import { buildMindsetFallback } from '../../../services/ai/mindset-fallback'
import { logRegisterViolations } from '../../../services/ai/scan-register-violations'
import type { ReflectionLens } from '../../../services/ai/reflection-lens'
import { InsightItemRepository } from '../repositories/insight-item.repository'
import { MoodEntryRepository } from '../../mood-entry/repositories/mood-entry.repository'
import { extractMemoryFact } from './_memory-fact'
import { skyWords } from '../../../services/ai/daily-prompt-lines'
import { getAiResultWithRetry } from './_ai-retry'
import { READING_PROMPT_VERSION } from '../../../services/ai/reading/build-reading-prompt'
import { loadPriorReadings } from './_reading-history'
import { recentMindsetTitlesFrom } from './_reading-recent'
import { currentEntryFrom, momentFor, skyExtrasFor } from './_daily-context'
import {
  type MoodEntryRow,
  isWeatherPromptTrusted,
  mindsetPromptFromTokens,
  readMoonPhase,
  readWeather,
} from './_mindset-prompt'

const insightItemRepository = new InsightItemRepository()
const moodEntryRepository = new MoodEntryRepository()

const wordsArrivedFor = async (moodEntryId: string): Promise<boolean> => {
  const stored = await moodEntryRepository.getUnique({ where: { id: moodEntryId } })
  return (stored?.reflection ?? '').trim().length > 0
}

export type DispatchMindsetInput = {
  entry: MoodEntryRow
  userId: string
  locale: SupportedLocale
  tokens: MindsetTokens
  premium: boolean
  lens: ReflectionLens
  writtenIn: SupportedLocale | null
  clientTimeZone?: string | undefined
  reading?: boolean
  log?: FastifyBaseLogger | undefined
}

const readingExtrasFor = async (args: DispatchMindsetInput) => {
  if (args.reading !== true) return null
  const priorReadings = await loadPriorReadings(args.userId, new Date(), args.entry.id, args.log)
  return { recentTitles: recentMindsetTitlesFrom(priorReadings ?? []) }
}

export const dispatchMindset = async (args: DispatchMindsetInput): Promise<void> => {
  const { entry, userId, locale, tokens, premium, lens, writtenIn, clientTimeZone, log } = args

  const trustedWeather = isWeatherPromptTrusted(entry.weatherSnapshot)
  const tokensForPrompt = trustedWeather ? tokens : { ...tokens, weather: null }
  const current = currentEntryFrom(entry)
  const moment = momentFor({
    capturedAt: entry.capturedAt,
    localDayKey: current.localDayKey,
    partOfDay: tokens.timeOfDay,
    clientTimeZone,
    sunriseAt: current.weatherSnapshot?.sunriseAt ?? null,
    sunsetAt: current.weatherSnapshot?.sunsetAt ?? null,
  })
  const sky = skyWords(
    trustedWeather ? readWeather(entry.weatherSnapshot) : null,
    skyExtrasFor(current, []),
    readMoonPhase(entry.moonPhase),
    locale,
  )
  // No lens on this path (brief §11.8): the stance blocks reach the model
  // here without anything to work on, and the lens survives only on daily and
  // weekly. `lens` still travels with the memory fact below, unchanged.
  const readingExtras = await readingExtrasFor(args)
  const promptInput = {
    ...mindsetPromptFromTokens(tokensForPrompt),
    moment,
    sky,
    ...(readingExtras ? { reading: readingExtras } : {}),
  }

  const result = await getAiResultWithRetry(
    'mindset',
    () => getMindset(promptInput, log),
    log,
  )

  const { title, body, source } = result
    ? { title: result.title, body: result.body, source: 'ai' as const }
    : (() => {
        const canned = buildMindsetFallback({ locale, timeOfDay: tokens.timeOfDay })
        return { title: canned.title, body: canned.body, source: 'canned' as const }
      })()

  const contextJson = {
    kind: 'mindset' as const,
    timeOfDay: tokens.timeOfDay,
    lead: tokens.lead,
    lifeArea: tokens.lifeArea,
    phaseTone: tokens.phaseTone,
    weather: tokens.weather,
    signTheme: tokens.moonTheme,
    signTexture: tokens.moonTexture,
    moment,
    sky,
    ...(readingExtras ? { prompt: READING_PROMPT_VERSION } : {}),
  }

  if (await wordsArrivedFor(entry.id)) {
    log?.info(`[ai:dispatch] words reached entry=${entry.id} while its wordless reading was written; dropping it`)
    return
  }

  log?.info(`[ai:dispatch] mindset ${source} for entry=${entry.id} locale=${locale}`)
  const wordlessReading = await insightItemRepository.create({
    data: {
      userId,
      moodEntryId: entry.id,
      cadence: 'daily',
      source,
      locale,
      title,
      body,
      contextJson: contextJson as unknown as Prisma.InputJsonValue,
    },
  })

  if (await wordsArrivedFor(entry.id)) {
    log?.info(`[ai:dispatch] words reached entry=${entry.id} as its wordless reading was stored; removing it`)
    await insightItemRepository.deleteMany({ where: { id: wordlessReading.id } })
    return
  }

  if (source === 'ai') {
    logRegisterViolations({ surface: 'mindset', locale, moodEntryId: entry.id, title, body, log })
  }

  if (premium && source === 'ai') {
    await extractMemoryFact({
      surface: 'mindset',
      userId,
      entry,
      writtenIn,
      lens,
      priorThreadPhrases: [],
      log,
    })
  }
}

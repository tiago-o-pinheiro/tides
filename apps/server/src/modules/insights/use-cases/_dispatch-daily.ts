import type { FastifyBaseLogger } from 'fastify'
import type { Prisma } from '@prisma/client'
import type { SupportedLocale } from '@tides/translations'
import type { MindsetTokens } from '@tides/insights'
import { type DailyPromptInput } from '../../../services/ai/build-prompt'
import { buildCannedFallback } from '../../../services/ai/canned-fallback'
import { hasMood } from '../../mood-entry/use-cases/_has-mood'
import { logRegisterViolations } from '../../../services/ai/scan-register-violations'
import { logBorrowedProse } from '../../../services/ai/scan-borrowed-prose'
import type { ReflectionLens } from '../../../services/ai/reflection-lens'
import { InsightItemRepository } from '../repositories/insight-item.repository'
import { extractMemoryFact, loadPriorThreadPhrases } from './_memory-fact'
import { getInsightWithRetry } from './_ai-retry'
import { computePattern, computeSinceLast, currentEntryFrom, momentFor, skyExtrasFor } from './_daily-context'
import { loadDailyHistory } from './_daily-history'
import {
  type MoodEntryRow,
  isWeatherPromptTrusted,
  isoDate,
  moonForCanned,
  readMoonPhase,
  readWeather,
  selectDailyThread,
  themeTokensForPrompt,
  weatherForCanned,
} from './_mindset-prompt'

const insightItemRepository = new InsightItemRepository()

export type DispatchDailyInput = {
  entry: MoodEntryRow
  userId: string
  locale: SupportedLocale
  tokens: MindsetTokens
  premium: boolean
  lens: ReflectionLens
  writtenIn: SupportedLocale | null
  astrologyEnabled: boolean
  clientTimeZone?: string | undefined
  entryLabels?: boolean
  log?: FastifyBaseLogger | undefined
}

export const dispatchDaily = async (args: DispatchDailyInput): Promise<void> => {
  const { entry, userId, locale, tokens, premium, lens, writtenIn, astrologyEnabled, clientTimeZone, entryLabels, log } = args

  const [priorThreadPhrases, history] = await Promise.all([
    premium ? loadPriorThreadPhrases(userId, entry.capturedAt, entry.id, log) : Promise.resolve([]),
    loadDailyHistory(userId, entry.capturedAt, entry.id, log),
  ])

  const current = currentEntryFrom(entry)
  const trustedWeather = isWeatherPromptTrusted(entry.weatherSnapshot)
  const dailyInput: DailyPromptInput = {
    isoDate: isoDate(entry.capturedAt),
    intensity: entry.intensity,
    descriptor: entry.descriptor,
    reflection: entry.reflection,
    weather: readWeather(entry.weatherSnapshot),
    moonPhase: readMoonPhase(entry.moonPhase),
    themeTokens: astrologyEnabled ? themeTokensForPrompt(tokens) : null,
    moment: momentFor({
      capturedAt: entry.capturedAt,
      localDayKey: current.localDayKey,
      partOfDay: tokens.timeOfDay,
      clientTimeZone,
      sunriseAt: current.weatherSnapshot?.sunriseAt ?? null,
      sunsetAt: current.weatherSnapshot?.sunsetAt ?? null,
    }),
    sky: skyExtrasFor(current, history),
    sinceLast: computeSinceLast(current, history),
    pattern: computePattern(current, history, { clientTimeZone, partOfDay: tokens.timeOfDay }),
  }
  const dailyPromptInput: DailyPromptInput = {
    ...dailyInput,
    ...selectDailyThread({
      weather: trustedWeather ? dailyInput.weather : null,
      themeTokens: dailyInput.themeTokens,
    }),
  }

  const result = await getInsightWithRetry(
    {
      cadence: 'daily',
      locale,
      daily: dailyPromptInput,
      lens,
    },
    log,
  )

  if (result) {
    log?.info(`[ai:dispatch] daily ai-sourced for entry=${entry.id} locale=${locale}`)
    await insightItemRepository.create({
      data: {
        userId,
        moodEntryId: entry.id,
        cadence: 'daily',
        source: 'ai',
        locale,
        title: result.title,
        body: result.body,
        contextJson: dailyInput as unknown as Prisma.InputJsonValue,
      },
    })

    logRegisterViolations({
      surface: 'daily',
      locale,
      moodEntryId: entry.id,
      title: result.title,
      body: result.body,
      log,
    })

    logBorrowedProse({
      surface: 'daily',
      moodEntryId: entry.id,
      title: result.title,
      body: result.body,
      threadPhrases: priorThreadPhrases,
      log,
    })

    if (premium) {
      await extractMemoryFact({
        surface: 'daily',
        userId,
        entry,
        writtenIn,
        lens,
        priorThreadPhrases,
        ...(entryLabels ? { entryLabels } : {}),
        log,
      })
    }
    return
  }

  const canned = buildCannedFallback({
    cadence: 'daily',
    locale,
    seed: entry.id,
    intensity: entry.intensity,
    hasMood: hasMood(entry),
    moonPhase: moonForCanned(entry.moonPhase),
    weather: weatherForCanned(entry.weatherSnapshot),
  })
  log?.info(`[ai:dispatch] daily canned for entry=${entry.id} locale=${locale}`)
  await insightItemRepository.create({
    data: {
      userId,
      moodEntryId: entry.id,
      cadence: 'daily',
      source: 'canned',
      locale,
      title: canned.title,
      body: canned.body,
      contextJson: dailyInput as unknown as Prisma.InputJsonValue,
    },
  })
}

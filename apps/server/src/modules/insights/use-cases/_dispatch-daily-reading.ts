import type { Prisma, ThreadChoice } from '@prisma/client'
import { Models } from '@tides/models'
import type { SupportedLocale } from '@tides/translations'
import { buildCannedFallback } from '../../../services/ai/canned-fallback'
import { hasMood } from '../../mood-entry/use-cases/_has-mood'
import {
  READING_PROMPT_VERSION,
  passageRef,
  readingSizeOf,
  type DailyReadingPromptInput,
  type ReadingPassage,
  type ReturningTo,
} from '../../../services/ai/reading/build-reading-prompt'
import { composeReadingBody, withEchoLeadGuarded } from '../../../services/ai/reading/compose-reading-body'
import { getReading } from '../../../services/ai/reading/get-reading'
import type { ParsedReading } from '../../../services/ai/reading/parse-reading-json'
import { ThreadChoiceRepository } from '../../day-page/repositories/thread-choice.repository'
import { MoodEntryRepository } from '../../mood-entry/repositories/mood-entry.repository'
import { InsightItemRepository } from '../repositories/insight-item.repository'
import { getAiResultWithRetry } from './_ai-retry'
import { currentEntryFrom, momentFor, skyExtrasFor } from './_daily-context'
import type { DispatchDailyInput } from './_dispatch-daily'
import { extractMemoryFact, loadPriorThreadPhrases } from './_memory-fact'
import {
  isWeatherPromptTrusted,
  isoDate,
  moonForCanned,
  readMoonPhase,
  readWeather,
  weatherForCanned,
} from './_mindset-prompt'
import {
  loadPriorReadings,
  loadReadingHistory,
  priorReadingRecordOf,
  type ReadingHistoryRow,
} from './_reading-history'
import { candidatesWithLabels, keptWhenWordsOf, localDayKeyInZone, whenWordsOf } from './_reading-earlier'
import { labelNamesOf, loadLiveLabelRefs } from './_reading-labels'
import {
  selectEarlierPassages,
  type PinnedThread,
  type ReadingLabelRef,
  type SelectedPassage,
} from './_reading-passages'
import { recentReadingsFrom } from './_reading-recent'
import { logReadingTelemetry } from './_reading-telemetry'

const insightItemRepository = new InsightItemRepository()
const threadChoiceRepository = new ThreadChoiceRepository()

const PASSAGE_LETTERS = ['A', 'B', 'C', 'D'] as const

type OfferedSentence = { text: string; moodEntryId: string; localDayKey: string; when: string }

const promptPassages = (
  selected: readonly SelectedPassage[],
  todayKey: string,
  locale: SupportedLocale,
): { passages: ReadingPassage[]; offered: Map<string, OfferedSentence> } => {
  const offered = new Map<string, OfferedSentence>()
  const passages = selected.map((passage, index) => {
    const letter = PASSAGE_LETTERS[index] ?? `P${index + 1}`
    const when = whenWordsOf(passage.localDayKey, todayKey, locale)
    passage.sentences.forEach((text, sentenceIndex) => {
      offered.set(passageRef(letter, sentenceIndex), {
        text,
        moodEntryId: passage.moodEntryId,
        localDayKey: passage.localDayKey,
        when,
      })
    })
    return { letter, when, sentences: passage.sentences }
  })
  return { passages, offered }
}

export const storedReadingOf = (
  parsed: ParsedReading,
  offered: ReadonlyMap<string, OfferedSentence>,
): Models.InsightReading => {
  const source = parsed.echo === null ? undefined : offered.get(parsed.echo.ref)
  const reading: Models.InsightReading = {
    version: Models.INSIGHT_READING_VERSION,
    paragraphs: parsed.paragraphs,
    echo:
      parsed.echo === null || source === undefined
        ? null
        : {
            text: source.text,
            moodEntryId: source.moodEntryId,
            localDayKey: source.localDayKey,
            lead: parsed.echo.lead,
            after: parsed.echo.after,
          },
    question: parsed.question,
    care: parsed.care,
  }
  return source === undefined ? reading : withEchoLeadGuarded(reading, source.when)
}

type TodayMemory = { keywords: string[]; themes: string[] }

const todayMemoryFrom = async (args: DispatchDailyInput): Promise<TodayMemory> => {
  if (!args.premium) return { keywords: [], themes: [] }
  const priorThreadPhrases = await loadPriorThreadPhrases(args.userId, args.entry.capturedAt, args.entry.id, args.log)
  const fact = await extractMemoryFact({
    surface: 'daily',
    userId: args.userId,
    entry: args.entry,
    writtenIn: args.writtenIn,
    lens: args.lens,
    priorThreadPhrases,
    ...(args.entryLabels ? { entryLabels: args.entryLabels } : {}),
    log: args.log,
  })
  return { keywords: fact?.keywords ?? [], themes: fact?.themes ?? [] }
}

const resumedSourceCandidate = async (
  userId: string,
  choice: ThreadChoice | null,
  history: readonly ReadingHistoryRow[],
  log: DispatchDailyInput['log'],
): Promise<ReadingHistoryRow | null> => {
  if (choice === null || history.some((row) => row.id === choice.moodEntryId)) return null
  try {
    const row = await new MoodEntryRepository().getUnique({
      where: { id: choice.moodEntryId },
      select: { id: true, userId: true, capturedAt: true, localDayKey: true, reflection: true, safetyFlag: true },
    })
    if (row === null || row.userId !== userId) return null
    return { ...row, memoryFact: null } as unknown as ReadingHistoryRow
  } catch (err) {
    log?.warn({ err }, '[ai:dispatch] resumed thread source read failed')
    return null
  }
}

const todayLabelsOf = async (
  args: DispatchDailyInput,
  themes: readonly string[],
): Promise<ReadingLabelRef[]> => {
  const labels = await loadLiveLabelRefs(
    args.userId,
    [{ id: args.entry.id, reflection: args.entry.reflection, themes }],
    args.log,
  )
  return labels.get(args.entry.id) ?? []
}

const returningToOf = (
  choice: ThreadChoice,
  todayKey: string,
  locale: SupportedLocale,
  clientTimeZone: string | undefined,
): ReturningTo => {
  const keptKey = localDayKeyInZone(choice.chosenAt ?? choice.createdAt, clientTimeZone)
  return { label: choice.label, keptWhen: keptWhenWordsOf(keptKey, todayKey, locale) }
}

export const dispatchDailyReading = async (args: DispatchDailyInput): Promise<void> => {
  const { entry, userId, locale, lens, tokens, clientTimeZone, log } = args
  const now = new Date()

  const [todayMemory, history, priorReadings] = await Promise.all([
    todayMemoryFrom(args),
    loadReadingHistory(userId, entry.capturedAt, entry.id, log),
    loadPriorReadings(userId, now, entry.id, log),
  ])
  const resumedChoice = await threadChoiceRepository.getOne({
    where: { userId, resumedInEntryId: entry.id, moodEntry: { safetyFlag: false } },
  })

  const current = currentEntryFrom(entry)
  const todayKey = current.localDayKey ?? isoDate(entry.capturedAt)
  const resumedSource = await resumedSourceCandidate(userId, resumedChoice, history, log)
  const [candidates, todayLabels] = await Promise.all([
    candidatesWithLabels(userId, resumedSource === null ? history : [...history, resumedSource], log),
    todayLabelsOf(args, todayMemory.themes),
  ])
  const pinnedThread: PinnedThread | null =
    resumedChoice === null ? null : { sourceEntryId: resumedChoice.moodEntryId, label: resumedChoice.label }
  const selected =
    priorReadings === null
      ? []
      : selectEarlierPassages({
          today: {
            id: entry.id,
            localDayKey: current.localDayKey,
            capturedAt: entry.capturedAt,
            keywords: todayMemory.keywords,
            labels: todayLabels,
          },
          candidates,
          priorReadings: priorReadings.map(priorReadingRecordOf),
          pinnedThread,
          now,
        })
  const { passages, offered } = promptPassages(selected, todayKey, locale)
  const recent = recentReadingsFrom(priorReadings ?? [])
  const labelNames = labelNamesOf(todayLabels, locale)

  const trustedWeather = isWeatherPromptTrusted(entry.weatherSnapshot)
  const prompt: DailyReadingPromptInput = {
    locale,
    descriptor: entry.descriptor,
    intensity: entry.intensity,
    reflection: entry.reflection,
    weather: trustedWeather ? readWeather(entry.weatherSnapshot) : null,
    moonPhase: readMoonPhase(entry.moonPhase),
    moment: momentFor({
      capturedAt: entry.capturedAt,
      localDayKey: current.localDayKey,
      partOfDay: tokens.timeOfDay,
      clientTimeZone,
      sunriseAt: current.weatherSnapshot?.sunriseAt ?? null,
      sunsetAt: current.weatherSnapshot?.sunsetAt ?? null,
    }),
    sky: skyExtrasFor(current, history),
    ...(resumedChoice
      ? { resumedThread: { label: resumedChoice.label }, returningTo: returningToOf(resumedChoice, todayKey, locale, clientTimeZone) }
      : {}),
    ...(labelNames.length > 0 ? { labels: labelNames } : {}),
    earlier: passages,
    recentReadings: recent,
  }
  const contextJson = {
    prompt: READING_PROMPT_VERSION,
    isoDate: isoDate(entry.capturedAt),
    intensity: entry.intensity,
    descriptor: entry.descriptor,
    reflection: entry.reflection,
    size: readingSizeOf(entry.reflection),
    weather: prompt.weather,
    moonPhase: prompt.moonPhase,
    moment: prompt.moment,
    sky: prompt.sky,
    labels: labelNames,
    offered: selected.map((passage, index) => ({
      letter: passages[index]?.letter ?? null,
      moodEntryId: passage.moodEntryId,
      sentences: passage.sentences.length,
    })),
  } as unknown as Prisma.InputJsonValue

  const parsed = await getAiResultWithRetry(
    'daily-reading',
    () => getReading({ locale, lens, prompt, offeredRefs: new Set(offered.keys()) }, log),
    log,
  )

  if (parsed === null) {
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
      data: { userId, moodEntryId: entry.id, cadence: 'daily', source: 'canned', locale, title: canned.title, body: canned.body, contextJson },
    })
    return
  }

  if (parsed.result.shape === 'body') {
    log?.warn({ event: 'ai.reading.body_only', moodEntryId: entry.id }, 'Reading came back in the old shape; stored as body only')
    await insightItemRepository.create({
      data: { userId, moodEntryId: entry.id, cadence: 'daily', source: 'ai', locale, title: parsed.result.title, body: parsed.result.body, contextJson },
    })
    return
  }

  const reading = storedReadingOf(parsed.result, offered)
  const body = composeReadingBody(reading, locale)
  log?.info(`[ai:dispatch] daily reading ai-sourced for entry=${entry.id} locale=${locale}`)
  await insightItemRepository.create({
    data: {
      userId,
      moodEntryId: entry.id,
      cadence: 'daily',
      source: 'ai',
      locale,
      title: parsed.result.title,
      body,
      contextJson,
      readingJson: reading as unknown as Prisma.InputJsonValue,
    },
  })

  logReadingTelemetry({
    moodEntryId: entry.id,
    locale,
    title: parsed.result.title,
    reading,
    notes: parsed.notes,
    offeredSentences: [...offered.values()].map((sentence) => sentence.text),
    recent,
    log,
  })
}

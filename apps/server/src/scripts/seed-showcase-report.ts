import { assessWindow, detectPatterns, GATES } from '@tides/patterns'
import { prisma } from '../services/db/prisma'
import { GetPatternCardUseCase } from '../modules/insights/use-cases/get-pattern-card.use-case'
import { assemblePatternInput } from '../modules/insights/use-cases/assemble-pattern-input.use-case'
import {
  anniversaryDayKeys,
  DENSE_WINDOW_DAYS,
  localDayKeyOf,
  toLocalDay,
  type ShowcaseDay,
  type ShowcaseLocale,
} from './seed-showcase-logic'

const LABEL = 'seed-showcase'

const todayCorpusName: Record<ShowcaseLocale, string> = {
  en: 'SHOWCASE_TODAY_EN',
  es: 'SHOWCASE_TODAY_ES',
  'pt-br': 'SHOWCASE_TODAY_PT_BR',
}

export const reportShowcase = async (
  userId: string,
  built: ShowcaseDay[],
  now: Date,
  locale: ShowcaseLocale,
): Promise<string[]> => {
  const failures: string[] = []
  const input = await assemblePatternInput(userId, { windowKey: 'showcase-report' })
  const window = assessWindow(input.days)

  console.log('')
  console.log(`=== [${LABEL}] verification ===`)
  console.log(`  entries written:      ${built.length}`)
  console.log(`  in 180-day window:    ${window.days.length}`)
  console.log(`  span (days):          ${window.spanDays}`)
  console.log(`  density:              ${(window.days.length / window.spanDays).toFixed(3)} (min ${GATES.densityMin})`)
  console.log(`  weather coverage:     ${window.coverage.toFixed(3)} (min ${GATES.weatherCoverageMin})`)
  console.log(`  lunar eligible:       ${window.lunarEligible} (span >= ${GATES.lunarMinSpanDays})`)
  console.log(`  dark:                 ${window.dark}`)

  const dense = built.filter((day) => day.band === 'dense').length
  const sparseInWindow = built.filter((day) => day.band === 'sparse' && day.offsetDays < GATES.windowMaxDays)
  console.log(`  dense-band entries:   ${dense} of ${DENSE_WINDOW_DAYS} days`)
  console.log(`  sparse-tail entries:  ${built.length - dense}`)
  console.log(
    `  sparse entries inside the statistical window: ${sparseInWindow.length} — the dense band is ` +
      `${DENSE_WINDOW_DAYS} days but the window is ${GATES.windowMaxDays}, so the tail is not fully ` +
      'outside it. Both bands carry the same planted signal, so the overlap reinforces rather than dilutes.',
  )

  const verdicts = detectPatterns(input)
  console.log(`  surviving verdicts:   ${verdicts.length} (one card is served per cycle; the rest wait)`)
  for (const verdict of verdicts) {
    console.log(`    - ${verdict.templateId} direction=${verdict.direction} lag=${verdict.lagFrame}`)
  }

  const card = await new GetPatternCardUseCase().execute(userId, locale)
  if (card) {
    const context = card.contextJson as { templateId?: string; direction?: string } | undefined
    console.log(`  pattern card:         ${context?.templateId} / ${context?.direction}`)
    console.log(`  pattern body:         ${card.body}`)
  } else {
    console.log('  pattern card:         NONE')
    failures.push('no pattern card surfaced')
  }

  const dailyRows = await prisma.insightItem.findMany({
    where: { userId: userId, cadence: 'daily', moodEntryId: { not: null } },
    select: { source: true, moodEntryId: true },
  })
  const aiRows = dailyRows.filter((row) => row.source === 'ai').length
  console.log(`  daily insight rows:   ${dailyRows.length} (ai=${aiRows}, canned=${dailyRows.length - aiRows})`)
  if (dailyRows.length > 0 && aiRows === 0) {
    console.log('  !! every daily insight fell back to canned prose — OPENAI_API_KEY is missing or the')
    console.log('  !! provider refused. These are DEGRADED screenshots. Do not shoot them.')
  }

  const todayKey = localDayKeyOf(toLocalDay(now))
  const todayEntry = await prisma.moodEntry.findFirst({
    where: { userId: userId, localDayKey: todayKey },
    select: { id: true, reflection: true },
  })
  const todayInsight = todayEntry
    ? await prisma.insightItem.findFirst({
        where: { userId: userId, cadence: 'daily', moodEntryId: todayEntry.id },
        select: { source: true, title: true },
      })
    : null
  console.log(`  today's entry:        ${todayEntry ? todayEntry.id : 'MISSING'}`)
  console.log(`  today's daily row:    ${todayInsight ? `${todayInsight.source} — ${todayInsight.title}` : 'MISSING'}`)
  if (!todayInsight) failures.push("today's entry has no daily InsightItem — Today would render the loading placeholder")
  if (todayEntry && now.getHours() < 18) {
    console.log(`  !! today's entry is stamped now, but ${todayCorpusName[locale]} describes an evening. Re-run`)
    console.log('  !! after 18:00 local for a coherent Today shot.')
  }

  const weekly = await prisma.insightItem.findFirst({
    where: { userId: userId, cadence: 'weekly' },
    orderBy: { createdAt: 'desc' },
    select: { source: true, weeklyWindowKey: true, title: true },
  })
  console.log(`  weekly row:           ${weekly ? `${weekly.source} window=${weekly.weeklyWindowKey} — ${weekly.title}` : 'MISSING'}`)

  const moonRecurrence = await prisma.insightItem.count({
    where: { userId: userId, cadence: 'moon-recurrence' },
  })
  const leaning = await prisma.insightItem.count({ where: { userId: userId, cadence: 'leaning' } })
  console.log(`  moon-recurrence rows: ${moonRecurrence}`)
  console.log(
    `  leaning rows:         ${leaning}` +
      (card ? ' — the one-way door is closed by an earned pattern, so silence here is correct' : ''),
  )

  const anniversaries = anniversaryDayKeys(now)
  for (const period of ['week', 'month', 'year'] as const) {
    const entry = await prisma.moodEntry.findFirst({
      where: { userId: userId, localDayKey: anniversaries[period] },
      select: { capturedAt: true, reflection: true, descriptor: true },
    })
    console.log(`  ${period} anniversary (${anniversaries[period]}): ${entry ? `"${entry.reflection}"` : 'MISSING'}`)
    if (!entry) failures.push(`${period} anniversary entry missing`)
  }

  if (window.days.length < GATES.globalMinEntries) failures.push(`only ${window.days.length} entries in window`)
  if (window.days.length / window.spanDays < GATES.densityMin) failures.push('density below the gate')
  if (window.coverage < GATES.weatherCoverageMin) failures.push('weather coverage below the gate')
  return failures
}


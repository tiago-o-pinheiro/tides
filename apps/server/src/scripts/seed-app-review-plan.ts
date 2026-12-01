import { createHash } from 'node:crypto'
import { dayKeyToEpochDay, epochDayToDayKey } from '@tides/patterns'
import type { SupportedLocale } from '@tides/translations'
import { buildCloudFreeDays, TODAY_EPOCH, type DayFixture } from './pattern-seed-helpers'

export const REVIEW_EMAIL = 'johndoe@tidesjournal.app'
export const REVIEW_ESSAY_ID = 'pause-before-the-answer'
const LOCAL_HOSTS = new Set(['localhost', '127.0.0.1', 'postgres'])
const SEED_VERSION = 'ios-review-journal-v1'

export type ReviewPlan = {
  email: string
  locale: SupportedLocale
  databaseHost: string
  databaseName: string
  dayKey: string
  planId: string
  days: DayFixture[]
}

export const buildReviewPlan = (
  databaseUrl: string,
  now: Date,
  qaLocale?: SupportedLocale,
): ReviewPlan => {
  let url: URL
  try {
    url = new URL(databaseUrl)
  } catch {
    throw new Error('DATABASE_URL must be a valid PostgreSQL URL')
  }
  if (!['postgres:', 'postgresql:'].includes(url.protocol) || !url.hostname || !url.pathname.slice(1)) {
    throw new Error('DATABASE_URL must identify a PostgreSQL host and database')
  }
  if (qaLocale && !LOCAL_HOSTS.has(url.hostname)) {
    throw new Error('--qa-locale is restricted to a local database host')
  }
  const locale = qaLocale ?? 'en'
  const email = qaLocale
    ? `johndoe+review-${qaLocale}@tidesjournal.app`
    : REVIEW_EMAIL
  const dayKey = now.toISOString().slice(0, 10)
  const todayEpoch = dayKeyToEpochDay(dayKey)
  const shift = (day: DayFixture): DayFixture => ({
    ...day,
    localDayKey: epochDayToDayKey(dayKeyToEpochDay(day.localDayKey) + todayEpoch - TODAY_EPOCH),
  })
  // Leave today and yesterday free for App Review to make its own check-in.
  const recent = buildCloudFreeDays(136, 'pattern-fixture:cloud-free')
    .map(shift)
    .filter((day) => dayKeyToEpochDay(day.localDayKey) <= todayEpoch - 2)
  const anniversary = shift(buildCloudFreeDays(366, 'app-review-anniversary')[0]!)
  const days = [anniversary, ...recent]
  const databaseName = decodeURIComponent(url.pathname.slice(1))
  const planId = createHash('sha256')
    .update(JSON.stringify({
      version: SEED_VERSION,
      host: url.hostname,
      port: url.port || '5432',
      databaseName,
      email,
      locale,
      dayKey,
      moodCount: days.length,
      essayId: REVIEW_ESSAY_ID,
    }))
    .digest('hex')
    .slice(0, 16)
  return { email, locale, databaseHost: url.hostname, databaseName, dayKey, planId, days }
}

export const reviewDreamDayKeys = (plan: ReviewPlan): string[] => {
  const epoch = dayKeyToEpochDay(plan.dayKey)
  return [9, 23, 51].map((offset) => epochDayToDayKey(epoch - offset))
}

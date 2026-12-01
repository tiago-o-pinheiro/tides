import type { TranslateFn } from '../../language/use-translate'
import { getLocalDayRange } from '../../tides/hooks/use-local-day-range'
import { readTodayEntryCache } from '../../tides/hooks/use-today-entry-cache'
import { authStore } from '../../../core/services/auth/auth-store'
import {
  computeDailyReminderTimes,
  DAILY_REMINDER_HOUR,
  localDayKey,
} from '../daily-reminder-planner'
import {
  armedTimesAfterScheduling,
  capWithinRollingWindow,
  spaceOutByMinGap,
  withinSharedWeeklyBudget,
} from '../notify-cadence'
import { getNotifyPrefs, updateNotifyPrefs } from '../notify-prefs'
import { nextMoonPhaseTransitions } from '../next-moon-phase-transitions'
import { nextMoonSignTransitions } from '../next-moon-sign-transitions'
import { currentScheduleGeneration } from './generation'
import { loadNotifications, DEFAULT_CHANNEL_ID } from './runtime'
import {
  DAILY_REMINDER_COPY_KEYS,
  DAILY_REMINDER_ID_PREFIX,
  MOON_PHASE_COPY_KEYS,
  MOON_PHASE_ID_PREFIX,
  MOON_SIGN_COPY_KEYS,
  MOON_SIGN_ID_PREFIX,
  dailyReminderBody,
  shiftIntoMorning,
} from './copy'
import {
  cancelAllDailyReminderNotifications,
  cancelAllMoonPhaseNotifications,
  cancelAllMoonSignNotifications,
} from './cancel'

const SCHEDULE_AHEAD_PHASE = 3
const SCHEDULE_AHEAD_SIGN = 4

export type ArmedMoonWindow = {
  dayKeys: Set<string>
  times: Date[]
}

export const scheduleMoonPhaseNotifications = async (
  t: TranslateFn,
  now: Date = new Date(),
  generation: number = currentScheduleGeneration(),
): Promise<ArmedMoonWindow> => {
  const phaseDays = new Set<string>()
  const Notifications = await loadNotifications()
  if (!Notifications) return { dayKeys: phaseDays, times: [] }
  const transitions = await nextMoonPhaseTransitions(now, SCHEDULE_AHEAD_PHASE)
  const candidates = transitions
    .filter((transition) => MOON_PHASE_COPY_KEYS[transition.phase] !== null)
    .map((transition) => ({ at: shiftIntoMorning(transition.at, now), transition }))
  const prefs = await getNotifyPrefs()
  const accepted = capWithinRollingWindow([], withinSharedWeeklyBudget(prefs, candidates, now))
  const requests: Parameters<typeof Notifications.scheduleNotificationAsync>[0][] = []
  for (const { at, transition } of accepted) {
    const copy = MOON_PHASE_COPY_KEYS[transition.phase]
    if (!copy) continue
    phaseDays.add(localDayKey(at))
    const seconds = Math.max(1, Math.floor((at.getTime() - now.getTime()) / 1000))
    requests.push({
      identifier: `${MOON_PHASE_ID_PREFIX}${at.toISOString()}`,
      content: {
        title: t(copy.title),
        body: t(copy.body),
        data: { trigger: 'moonPhase', phase: transition.phase },
      },
      trigger: {
        type: Notifications.SchedulableTriggerInputTypes.TIME_INTERVAL,
        seconds,
        repeats: false,
        channelId: DEFAULT_CHANNEL_ID,
      },
    })
  }
  if (generation !== currentScheduleGeneration()) return { dayKeys: new Set(), times: [] }
  await cancelAllMoonPhaseNotifications()
  await Promise.allSettled(
    requests.map((request) => Notifications.scheduleNotificationAsync(request)),
  )
  const armedAt = accepted.map(({ at }) => at)
  await updateNotifyPrefs((current) => ({
    ...current,
    armedMoonPhaseAt: armedTimesAfterScheduling(current, now, armedAt),
  }))
  return { dayKeys: phaseDays, times: accepted.map(({ at }) => at) }
}

export const scheduleMoonSignNotifications = async (
  t: TranslateFn,
  phaseWindow: { dayKeys: ReadonlySet<string>; times: ReadonlyArray<Date> },
  now: Date = new Date(),
  generation: number = currentScheduleGeneration(),
): Promise<ArmedMoonWindow> => {
  const signDays = new Set<string>()
  const Notifications = await loadNotifications()
  if (!Notifications) return { dayKeys: signDays, times: [] }
  const COLLISION_HEADROOM = 3
  const ingresses = await nextMoonSignTransitions(
    now,
    SCHEDULE_AHEAD_SIGN + COLLISION_HEADROOM,
  )
  const dayFiltered = ingresses
    .filter((ingress) => MOON_SIGN_COPY_KEYS[ingress.sign] !== null)
    .map((ingress) => ({ at: shiftIntoMorning(ingress.at, now), ingress }))
    .filter(({ at }) => !phaseWindow.dayKeys.has(localDayKey(at)))
  const spaced = spaceOutByMinGap(phaseWindow.times, dayFiltered).slice(
    0,
    SCHEDULE_AHEAD_SIGN,
  )
  const requests: Parameters<typeof Notifications.scheduleNotificationAsync>[0][] = []
  for (const { at, ingress } of spaced) {
    const copy = MOON_SIGN_COPY_KEYS[ingress.sign]
    if (!copy) continue
    signDays.add(localDayKey(at))
    const seconds = Math.max(1, Math.floor((at.getTime() - now.getTime()) / 1000))
    requests.push({
      identifier: `${MOON_SIGN_ID_PREFIX}${at.toISOString()}`,
      content: {
        title: t(copy.title),
        body: t(copy.body),
        data: { trigger: 'moonSign', sign: ingress.sign },
      },
      trigger: {
        type: Notifications.SchedulableTriggerInputTypes.TIME_INTERVAL,
        seconds,
        repeats: false,
        channelId: DEFAULT_CHANNEL_ID,
      },
    })
  }
  if (generation !== currentScheduleGeneration()) return { dayKeys: new Set(), times: [] }
  await cancelAllMoonSignNotifications()
  await Promise.allSettled(
    requests.map((request) => Notifications.scheduleNotificationAsync(request)),
  )
  return { dayKeys: signDays, times: spaced.map(({ at }) => at) }
}

export const scheduleDailyReminderNotifications = async (
  t: TranslateFn,
  moonDays: ReadonlySet<string>,
  now: Date = new Date(),
  hour: number = DAILY_REMINDER_HOUR,
  generation: number = currentScheduleGeneration(),
): Promise<void> => {
  const Notifications = await loadNotifications()
  if (!Notifications) return
  const prefs = await getNotifyPrefs()
  const todayEntryLogged =
    readTodayEntryCache(getLocalDayRange(now).from, authStore.getState().user?.id ?? null) !==
    null
  const times = computeDailyReminderTimes(
    now,
    moonDays,
    { anyTrigger: prefs.lastFiredAt, dailyReminder: prefs.dailyReminderFiredAt },
    todayEntryLogged,
    hour,
  )
  const requests = times.map((at) => {
    const seconds = Math.max(1, Math.floor((at.getTime() - now.getTime()) / 1000))
    return {
      identifier: `${DAILY_REMINDER_ID_PREFIX}${at.toISOString()}`,
      content: {
        title: t(DAILY_REMINDER_COPY_KEYS.title),
        body: dailyReminderBody(at, now, t),
        data: { trigger: 'dailyReminder' },
      },
      trigger: {
        type: Notifications.SchedulableTriggerInputTypes.TIME_INTERVAL,
        seconds,
        repeats: false,
        channelId: DEFAULT_CHANNEL_ID,
      },
    } satisfies Parameters<typeof Notifications.scheduleNotificationAsync>[0]
  })
  if (generation !== currentScheduleGeneration()) return
  await cancelAllDailyReminderNotifications()
  await Promise.allSettled(
    requests.map((request) => Notifications.scheduleNotificationAsync(request)),
  )
}

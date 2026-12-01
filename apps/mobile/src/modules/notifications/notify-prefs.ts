import * as SecureStore from 'expo-secure-store'
import {
  DEFAULT_DAILY_REMINDER_HOUR,
  DEFAULT_NOTIFY_PREFS,
  type NotifyPrefs,
} from './notify-prefs.types'

export type { NotifyPrefs }
export { DEFAULT_NOTIFY_PREFS, DEFAULT_DAILY_REMINDER_HOUR }


const PREFS_KEY = 'tides.notifyPrefs'

let availabilityChecked = false
let secureStoreAvailable = true
const memoryFallback = new Map<string, string>()

const checkAvailability = async (): Promise<boolean> => {
  if (availabilityChecked) return secureStoreAvailable
  try {
    secureStoreAvailable = await SecureStore.isAvailableAsync()
  } catch {
    secureStoreAvailable = false
  }
  availabilityChecked = true
  return secureStoreAvailable
}

const readRaw = async (): Promise<string | null> => {
  const available = await checkAvailability()
  if (!available) return memoryFallback.get(PREFS_KEY) ?? null
  try {
    return await SecureStore.getItemAsync(PREFS_KEY)
  } catch {
    return memoryFallback.get(PREFS_KEY) ?? null
  }
}

const writeRaw = async (value: string): Promise<void> => {
  const available = await checkAvailability()
  if (!available) {
    memoryFallback.set(PREFS_KEY, value)
    return
  }
  try {
    await SecureStore.setItemAsync(PREFS_KEY, value)
  } catch {
    memoryFallback.set(PREFS_KEY, value)
  }
}

const deleteRaw = async (): Promise<void> => {
  memoryFallback.delete(PREFS_KEY)
  const available = await checkAvailability()
  if (!available) return
  try {
    await SecureStore.deleteItemAsync(PREFS_KEY)
  } catch (error) {
    if (__DEV__) console.warn('[tides] SecureStore.deleteItem (notifyPrefs) failed', error)
  }
}

const parsePrefs = (raw: string | null): NotifyPrefs => {
  if (!raw) return DEFAULT_NOTIFY_PREFS
  try {
    const parsed = JSON.parse(raw) as Partial<NotifyPrefs>
    return {
      master: Boolean(parsed.master),
      moonPhase: Boolean(parsed.moonPhase),
      moonSign: Boolean(parsed.moonSign),
      newInsight: Boolean(parsed.newInsight),
      dailyReminder: Boolean(parsed.dailyReminder),
      dailyReminderHour:
        typeof parsed.dailyReminderHour === 'number' &&
        Number.isInteger(parsed.dailyReminderHour) &&
        parsed.dailyReminderHour >= 0 &&
        parsed.dailyReminderHour <= 23
          ? parsed.dailyReminderHour
          : DEFAULT_DAILY_REMINDER_HOUR,
      lastFiredAt:
        typeof parsed.lastFiredAt === 'string' ? parsed.lastFiredAt : null,
      firedThisWeek:
        typeof parsed.firedThisWeek === 'number' ? parsed.firedThisWeek : 0,
      weekResetAt:
        typeof parsed.weekResetAt === 'string' ? parsed.weekResetAt : null,
      dailyReminderFiredAt:
        typeof parsed.dailyReminderFiredAt === 'string'
          ? parsed.dailyReminderFiredAt
          : null,
      lastCappedFiredAt:
        typeof parsed.lastCappedFiredAt === 'string' ? parsed.lastCappedFiredAt : null,
      armedMoonPhaseAt: Array.isArray(parsed.armedMoonPhaseAt)
        ? parsed.armedMoonPhaseAt.filter((at): at is string => typeof at === 'string')
        : [],
      seenInsightIds: Array.isArray(parsed.seenInsightIds)
        ? parsed.seenInsightIds.filter(
            (id): id is string => typeof id === 'string',
          )
        : [],
    }
  } catch {
    return DEFAULT_NOTIFY_PREFS
  }
}

export const getNotifyPrefs = async (): Promise<NotifyPrefs> => {
  const raw = await readRaw()
  return parsePrefs(raw)
}

export const setNotifyPrefs = async (prefs: NotifyPrefs): Promise<void> => {
  await writeRaw(JSON.stringify(prefs))
}

let writeQueue: Promise<unknown> = Promise.resolve()

export const updateNotifyPrefs = (
  updater: (prev: NotifyPrefs) => NotifyPrefs,
): Promise<NotifyPrefs> => {
  const next = writeQueue.catch(() => {}).then(async () => {
    const prev = await getNotifyPrefs()
    const applied = updater(prev)
    if (applied !== prev) {
      await setNotifyPrefs(applied)
    }
    return applied
  })
  writeQueue = next.catch(() => {})
  return next
}

export const clearNotifyPrefs = (): Promise<void> => {
  const next = writeQueue.catch(() => {}).then(deleteRaw)
  writeQueue = next.catch(() => {})
  return next
}

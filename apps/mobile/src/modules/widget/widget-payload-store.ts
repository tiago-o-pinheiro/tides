import { ExtensionStorage } from '@bacons/apple-targets'
import AsyncStorage from '@react-native-async-storage/async-storage'
import { Platform } from 'react-native'
import { SKY_WIDGET_APP_GROUP } from './sky-widget-config'
import {
  WIDGET_DAY_HORIZON,
  WIDGET_PAYLOAD_VERSION,
  type WidgetDay,
  type WidgetPayload,
  type WidgetToday,
} from './payload.types'

const STORAGE_KEY = 'tides.widget.v1'

const appGroupStorage = new ExtensionStorage(SKY_WIDGET_APP_GROUP)

const DAY_KEY_PATTERN = /^\d{4}-\d{2}-\d{2}$/

const isDayKey = (value: unknown): value is string =>
  typeof value === 'string' && DAY_KEY_PATTERN.test(value)

const isStringOrNull = (value: unknown): value is string | null =>
  value === null || typeof value === 'string'

const isFiniteNumberInUnitRange = (value: unknown): value is number =>
  typeof value === 'number' && Number.isFinite(value) && value >= 0 && value <= 1

const isWidgetDay = (value: unknown): value is WidgetDay => {
  if (!value || typeof value !== 'object') return false
  const candidate = value as Partial<WidgetDay>
  return (
    isDayKey(candidate.dayKey) &&
    isStringOrNull(candidate.skyNoteText) &&
    isStringOrNull(candidate.anticipationText) &&
    isStringOrNull(candidate.moonSignName) &&
    isStringOrNull(candidate.phaseName) &&
    (candidate.illumination === null || isFiniteNumberInUnitRange(candidate.illumination)) &&
    (candidate.waxing === null || typeof candidate.waxing === 'boolean')
  )
}

const isIntegerInRange = (value: unknown, min: number, max: number): value is number =>
  typeof value === 'number' && Number.isInteger(value) && value >= min && value <= max

const isOptionalIntegerInRange = (value: unknown, min: number, max: number): boolean =>
  value === undefined || isIntegerInRange(value, min, max)

const isWidgetToday = (value: unknown): value is WidgetToday => {
  if (value === null) return true
  if (!value || typeof value !== 'object') return false
  const candidate = value as Partial<NonNullable<WidgetToday>>
  return (
    isDayKey(candidate.dayKey) &&
    isIntegerInRange(candidate.moodIdx, 0, 4) &&
    isOptionalIntegerInRange(candidate.moodSlot, 0, 4) &&
    isOptionalIntegerInRange(candidate.intensity, 1, 5)
  )
}

const isWidgetPayload = (value: unknown): value is WidgetPayload => {
  if (!value || typeof value !== 'object') return false
  const candidate = value as Partial<WidgetPayload>
  return (
    candidate.version === WIDGET_PAYLOAD_VERSION &&
    typeof candidate.locale === 'string' &&
    typeof candidate.timeZone === 'string' &&
    Array.isArray(candidate.days) &&
    candidate.days.length === WIDGET_DAY_HORIZON &&
    candidate.days.every(isWidgetDay) &&
    isWidgetToday(candidate.today) &&
    (candidate.southern === undefined || typeof candidate.southern === 'boolean')
  )
}

export const writeWidgetPayload = async (payload: WidgetPayload): Promise<void> => {
  if (Platform.OS === 'ios') {
    try {
      // `ExtensionStorage.set`'s declared type is narrower (flat records of
      // string | number) than what it actually accepts at runtime — a plain
      // object routes to the native `setObject` path, which JSON-serializes
      // the value as-is (nested arrays, nulls, and all) into the App Group's
      // UserDefaults. `WidgetPayload`'s real shape round-trips through that
      // path unchanged; only the .d.ts undersells it.
      appGroupStorage.set(STORAGE_KEY, payload as unknown as Record<string, string | number>)
    } catch {}
    return
  }
  try {
    await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(payload))
  } catch {}
}

export const readWidgetPayload = async (): Promise<WidgetPayload | null> => {
  if (Platform.OS === 'ios') {
    try {
      const raw = appGroupStorage.get(STORAGE_KEY)
      if (raw === null) return null
      const parsed = JSON.parse(raw) as unknown
      return isWidgetPayload(parsed) ? parsed : null
    } catch {
      return null
    }
  }
  try {
    const raw = await AsyncStorage.getItem(STORAGE_KEY)
    if (raw === null) return null
    const parsed = JSON.parse(raw) as unknown
    return isWidgetPayload(parsed) ? parsed : null
  } catch {
    return null
  }
}

export const clearWidgetPayload = async (): Promise<void> => {
  if (Platform.OS === 'ios') {
    try {
      appGroupStorage.remove(STORAGE_KEY)
    } catch {}
    return
  }
  try {
    await AsyncStorage.removeItem(STORAGE_KEY)
  } catch {}
}

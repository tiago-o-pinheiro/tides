import { type Models } from '@tides/models'
import { createPersistedCache, userKey, userLocaleClearKeys, userLocaleKey } from './persisted-cache-core'

const droppedThreadLabels = createPersistedCache<readonly string[]>({
  storageKey: userKey('tides.cache.droppedThreadLabels.v1'),
  version: 1,
  validate: (data): data is readonly string[] => Array.isArray(data) && data.every((label) => typeof label === 'string'),
})

const recentDroppedLabels = (labels: readonly string[]): readonly string[] =>
  [...new Set([...labels].reverse())].slice(0, 20).reverse()

const droppedLabelListeners = new Set<() => void>()
const notifyDroppedLabels = (): void => {
  for (const listener of droppedLabelListeners) listener()
}

export const droppedThreadLabelsCache = {
  ...droppedThreadLabels,
  subscribe: (listener: () => void): (() => void) => {
    droppedLabelListeners.add(listener)
    return () => { droppedLabelListeners.delete(listener) }
  },
  hydrate: async (): Promise<void> => {
    await droppedThreadLabels.hydrate()
    const labels = droppedThreadLabels.read()
    if (labels !== null) {
      const recent = recentDroppedLabels(labels)
      if (recent.length !== labels.length || recent.some((label, index) => label !== labels[index])) {
        droppedThreadLabels.write(recent)
      }
    }
    notifyDroppedLabels()
  },
  write: (labels: readonly string[]): void => {
    droppedThreadLabels.write(recentDroppedLabels(labels))
    notifyDroppedLabels()
  },
  writeSettled: (labels: readonly string[]): Promise<boolean> => {
    const settled = droppedThreadLabels.writeSettled(recentDroppedLabels(labels))
    notifyDroppedLabels()
    return settled
  },
  writeDurable: async (labels: readonly string[]): Promise<boolean> => {
    const stored = await droppedThreadLabels.writeDurable(recentDroppedLabels(labels))
    if (stored) notifyDroppedLabels()
    return stored
  },
  clear: (): void => {
    droppedThreadLabels.clear()
    notifyDroppedLabels()
  },
}

export type PersistedSkyEchoState = {
  pinnedLocalDate: string
  selection: { entryId: string; tier: string; matchKind: string } | null
  cooldown: Record<string, number>
  lastEchoEpochDay: number | null
  anniversaryPinned?: boolean
  weatherPresent?: boolean
  pinnedEntryPrevCooldown?: number | null
  prevLastEchoEpochDay?: number | null
}

const isNumberOrNull = (value: unknown): value is number | null =>
  value === null || typeof value === 'number'

const isBoolOrUndefined = (value: unknown): boolean =>
  value === undefined || typeof value === 'boolean'

const isSkyEchoState = (data: unknown): data is PersistedSkyEchoState => {
  if (!data || typeof data !== 'object') return false
  const blob = data as Record<string, unknown>
  if (typeof blob.pinnedLocalDate !== 'string') return false
  if (blob.selection !== null) {
    if (!blob.selection || typeof blob.selection !== 'object') return false
    const selection = blob.selection as Record<string, unknown>
    if (
      typeof selection.entryId !== 'string' ||
      typeof selection.tier !== 'string' ||
      typeof selection.matchKind !== 'string'
    ) {
      return false
    }
  }
  if (!blob.cooldown || typeof blob.cooldown !== 'object') return false
  for (const value of Object.values(blob.cooldown as Record<string, unknown>)) {
    if (typeof value !== 'number') return false
  }
  if (!isNumberOrNull(blob.lastEchoEpochDay)) return false
  if (!isBoolOrUndefined(blob.anniversaryPinned)) return false
  if (!isBoolOrUndefined(blob.weatherPresent)) return false
  if (blob.pinnedEntryPrevCooldown !== undefined && !isNumberOrNull(blob.pinnedEntryPrevCooldown)) {
    return false
  }
  if (blob.prevLastEchoEpochDay !== undefined && !isNumberOrNull(blob.prevLastEchoEpochDay)) {
    return false
  }
  return true
}

export const skyEchoCache = createPersistedCache<PersistedSkyEchoState>({
  storageKey: userKey('tides.cache.skyEcho.v1'),
  version: 1,
  validate: isSkyEchoState,
})

export type PersistedMemoryThreadSelection = {
  threadKey: string
  label: string
  ageInDays: number
  ageBucket: string
  sourceEntryId: string
  sourceEntry: Models.MoodEntry
  occurrenceEntryIds: string[]
}

export type PersistedMemoryThreadState = {
  pinnedLocalDate: string
  selection: PersistedMemoryThreadSelection | null
  cooldown: Record<string, number>
  pinnedPrevCooldown?: Record<string, number> | null
}

// R-Q1 §4.5: a selection whose entry is missing, unrenderable, or has no
// reflection would restore a card whose press cannot land, so it is rejected
// at read time rather than trusted because it once passed a write.
const isThreadSourceEntry = (value: unknown): value is Models.MoodEntry => {
  if (!value || typeof value !== 'object') return false
  const entry = value as Record<string, unknown>
  return (
    typeof entry.id === 'string' &&
    typeof entry.updatedAt === 'string' &&
    typeof entry.capturedAt === 'string' &&
    typeof entry.descriptor === 'string' &&
    typeof entry.intensity === 'number' &&
    typeof entry.reflection === 'string' &&
    entry.reflection.trim().length > 0
  )
}

const isMemoryThreadSelection = (value: unknown): value is PersistedMemoryThreadSelection => {
  if (!value || typeof value !== 'object') return false
  const blob = value as Record<string, unknown>
  if (
    typeof blob.threadKey !== 'string' ||
    typeof blob.label !== 'string' ||
    typeof blob.ageInDays !== 'number' ||
    typeof blob.ageBucket !== 'string' ||
    typeof blob.sourceEntryId !== 'string'
  ) {
    return false
  }
  if (!isThreadSourceEntry(blob.sourceEntry)) return false
  if (!Array.isArray(blob.occurrenceEntryIds)) return false
  return blob.occurrenceEntryIds.every((id) => typeof id === 'string')
}

const isMemoryThreadState = (data: unknown): data is PersistedMemoryThreadState => {
  if (!data || typeof data !== 'object') return false
  const blob = data as Record<string, unknown>
  if (typeof blob.pinnedLocalDate !== 'string') return false
  if (blob.selection !== null && !isMemoryThreadSelection(blob.selection)) return false
  if (!blob.cooldown || typeof blob.cooldown !== 'object') return false
  for (const value of Object.values(blob.cooldown as Record<string, unknown>)) {
    if (typeof value !== 'number') return false
  }
  if (
    blob.pinnedPrevCooldown !== undefined &&
    blob.pinnedPrevCooldown !== null &&
    typeof blob.pinnedPrevCooldown !== 'object'
  ) {
    return false
  }
  return true
}

const memoryThreadV1Key = userKey('tides.cache.memoryThread.v1')

// R-Q1 §4.5: v1 held a sourceEntryId and no entry, so a surviving v1 pin
// would spend the rest of that day offering a press that cannot open. v2 is a
// drop, never a migration -- the new key never reads v1's bytes, and clearing
// removes them so the label they carry does not outlive the account.
export const memoryThreadCache = createPersistedCache<PersistedMemoryThreadState>({
  storageKey: userKey('tides.cache.memoryThread.v2'),
  version: 2,
  validate: isMemoryThreadState,
  clearKeys: () => {
    const legacy = memoryThreadV1Key()
    return legacy === null ? [] : [legacy]
  },
})

export type PersistedDailyBeats = {
  skyNoteRevealedDay: string | null
  heldCommitBeatDay: string | null
}

const isStringOrNull = (value: unknown): value is string | null =>
  value === null || typeof value === 'string'

const isDailyBeats = (data: unknown): data is PersistedDailyBeats => {
  if (!data || typeof data !== 'object') return false
  const blob = data as Record<string, unknown>
  return isStringOrNull(blob.skyNoteRevealedDay) && isStringOrNull(blob.heldCommitBeatDay)
}

export const dailyBeatsCache = createPersistedCache<PersistedDailyBeats>({
  storageKey: userKey('tides.cache.dailyBeats.v1'),
  version: 1,
  validate: isDailyBeats,
})

export type PersistedPlaceLabel = {
  latitude: number
  longitude: number
  label: string
}

export type PersistedPlaceLabels = {
  entries: PersistedPlaceLabel[]
}

const isPlaceLabels = (data: unknown): data is PersistedPlaceLabels => {
  if (!data || typeof data !== 'object') return false
  const blob = data as Record<string, unknown>
  if (!Array.isArray(blob.entries)) return false
  return blob.entries.every((entry) => {
    if (!entry || typeof entry !== 'object') return false
    const candidate = entry as Record<string, unknown>
    return (
      typeof candidate.latitude === 'number' &&
      typeof candidate.longitude === 'number' &&
      typeof candidate.label === 'string'
    )
  })
}

export const placeLabelCache = createPersistedCache<PersistedPlaceLabels>({
  storageKey: userLocaleKey('tides.cache.placeLabels.v2'),
  clearKeys: userLocaleClearKeys('tides.cache.placeLabels.v2'),
  version: 1,
  validate: isPlaceLabels,
})

export type PersistedShownPrompt = {
  dayKey: string
  promptId: string
}

export type PersistedPromptHistory = {
  shown: PersistedShownPrompt[]
}

const isPromptHistory = (data: unknown): data is PersistedPromptHistory => {
  if (!data || typeof data !== 'object') return false
  const blob = data as Record<string, unknown>
  if (!Array.isArray(blob.shown)) return false
  return blob.shown.every((shown) => {
    if (!shown || typeof shown !== 'object') return false
    const candidate = shown as Record<string, unknown>
    return typeof candidate.dayKey === 'string' && typeof candidate.promptId === 'string'
  })
}

export const promptHistoryCache = createPersistedCache<PersistedPromptHistory>({
  storageKey: userKey('tides.cache.promptHistory.v1'),
  version: 1,
  validate: isPromptHistory,
})

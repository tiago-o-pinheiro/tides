import AsyncStorage from '@react-native-async-storage/async-storage'
import { Models } from '@tides/models'
import { type LocalDayRange } from '../../../modules/tides/hooks/use-local-day-range'
import { stringifyForStorage } from '../cache/stringify-for-storage'
import { isEncryptedBlob, readEncryptedItem, writeEncryptedItem } from '../cache/encrypted-storage'

export type ProfilePatchBody = Partial<{
  name: string | null
  birthDate: string | null
  birthTime: string | null
  birthPlace: string | null
  birthPlaceLat: number | null
  birthPlaceLng: number | null
  language: Models.Language
  locationLabel: string | null
  locationLat: number | null
  locationLng: number | null
  onboardedAt: boolean
  reflectionLens: Models.ReflectionLens
  astrologyEnabled: boolean
}>

export const ONBOARDING_COMPLETION_OUTBOX_ID = 'onboarding-complete'

export type LandedMoodCreate = Models.MoodEntry

export type OutboxItem =
  | {
      id: string
      userId: string
      kind: 'mood-create'
      clientEntryId: string
      payload: Models.CreateMoodEntryInput
      params: LocalDayRange
      createdAt: string
      landed?: LandedMoodCreate
      resumedThreadSourceEntryId?: string
    }
  | {
      id: string
      userId: string
      kind: 'profile-patch'
      payload: ProfilePatchBody
      createdAt: string
    }
  | {
      id: string
      userId: string
      kind: 'questions-response'
      payload: Models.RecordQuestionResponseInput
      createdAt: string
    }
  | {
      id: string
      userId: string
      kind: 'dream-create'
      clientDreamId: string
      payload: Models.CreateDreamEntryInput
      params: LocalDayRange
      createdAt: string
    }

const STORAGE_KEY = 'tides.outbox.v1'
const VERSION = 2

type Envelope = {
  version: number
  items: OutboxItem[]
}

let idCounter = 0

export const nextOutboxId = (prefix = 'pending'): string => {
  idCounter += 1
  return `${prefix}:${Date.now()}:${idCounter}`
}

let mirror: OutboxItem[] = []
let hydratePromise: Promise<void> | null = null
let clearGeneration = 0

const OUTBOX_KINDS: readonly OutboxItem['kind'][] = [
  'mood-create',
  'profile-patch',
  'questions-response',
  'dream-create',
]

const isStoredAnswer = (value: unknown): boolean => {
  if (!value || typeof value !== 'object') return false
  const answer = value as { itemId?: unknown; kind?: unknown; optionId?: unknown }
  if (typeof answer.itemId !== 'string') return false
  if (answer.kind === 'passed') return true
  return answer.kind === 'answered' && typeof answer.optionId === 'string'
}

// The one payload on disk that carries Article 9 answers is also the one the
// store cannot re-derive if it is corrupt, so it is checked in full rather than
// shallowly: a half-parsed response would be posted and rejected, and the
// rejection is silent by design.
const isQuestionsResponsePayload = (value: unknown): boolean => {
  if (!value || typeof value !== 'object') return false
  const payload = value as {
    outcome?: unknown
    itemSetVersion?: unknown
    consentVersion?: unknown
    answers?: unknown
  }
  if (payload.outcome !== 'kept') return false
  if (typeof payload.itemSetVersion !== 'string') return false
  if (typeof payload.consentVersion !== 'string') return false
  return Array.isArray(payload.answers) && payload.answers.every(isStoredAnswer)
}

const isDreamCreateItem = (candidate: Record<string, unknown>): boolean => {
  const payload = candidate.payload as Record<string, unknown>
  const params = candidate.params as Record<string, unknown> | undefined
  return (
    typeof candidate.clientDreamId === 'string' &&
    typeof payload.moodSlot === 'number' &&
    typeof payload.descriptor === 'string' &&
    typeof payload.text === 'string' &&
    typeof payload.capturedAt === 'string' &&
    typeof params?.from === 'string' &&
    typeof params?.to === 'string'
  )
}

const isOutboxItem = (value: unknown): value is OutboxItem => {
  if (!value || typeof value !== 'object') return false
  const candidate = value as {
    id?: unknown
    userId?: unknown
    kind?: unknown
    payload?: unknown
  }
  if (typeof candidate.id !== 'string') return false
  if (typeof candidate.userId !== 'string') return false
  if (!OUTBOX_KINDS.includes(candidate.kind as OutboxItem['kind'])) return false
  if (!candidate.payload || typeof candidate.payload !== 'object') return false
  if (candidate.kind === 'questions-response') {
    return isQuestionsResponsePayload(candidate.payload)
  }
  if (candidate.kind === 'dream-create') {
    return isDreamCreateItem(value as Record<string, unknown>)
  }
  return true
}

const isWholeEntry = (value: unknown): boolean => {
  if (!value || typeof value !== 'object') return false
  const entry = value as Record<string, unknown>
  return (
    typeof entry.id === 'string' &&
    typeof entry.reflection === 'string' &&
    typeof entry.capturedAt === 'string' &&
    typeof entry.descriptor === 'string' &&
    typeof entry.intensity === 'number'
  )
}

const withoutPartialLanded = (item: OutboxItem): OutboxItem => {
  if (item.kind !== 'mood-create' || item.landed === undefined || isWholeEntry(item.landed)) return item
  const { landed: _partialLanded, ...unlanded } = item
  return unlanded
}

type ParsedEnvelope = { valid: boolean; items: OutboxItem[] }

const parseEnvelope = (raw: string | null): ParsedEnvelope => {
  if (raw === null) return { valid: false, items: [] }
  try {
    const parsed = JSON.parse(raw) as unknown
    if (!parsed || typeof parsed !== 'object') return { valid: false, items: [] }
    const candidate = parsed as { version?: unknown; items?: unknown }
    if (candidate.version !== VERSION) return { valid: false, items: [] }
    if (!Array.isArray(candidate.items)) return { valid: false, items: [] }
    return { valid: true, items: candidate.items.filter(isOutboxItem).map(withoutPartialLanded) }
  } catch {
    return { valid: false, items: [] }
  }
}

const persist = (): void => {
  const envelope: Envelope = { version: VERSION, items: mirror }
  void writeEncryptedItem(AsyncStorage, STORAGE_KEY, stringifyForStorage(envelope)).catch(() => {})
}

const mergeStoredWithPending = (stored: OutboxItem[], pending: OutboxItem[]): OutboxItem[] => {
  const pendingIds = new Set(pending.map((item) => item.id))
  return [...stored.filter((item) => !pendingIds.has(item.id)), ...pending]
}

const hydrate = (): Promise<void> => {
  if (hydratePromise) return hydratePromise
  hydratePromise = (async () => {
    const generation = clearGeneration
    try {
      const storedRaw = await AsyncStorage.getItem(STORAGE_KEY)
      const raw = await readEncryptedItem({ getItem: async () => storedRaw }, STORAGE_KEY)
      if (generation !== clearGeneration) return
      const { valid, items } = parseEnvelope(raw)
      const pending = mirror
      mirror = mergeStoredWithPending(items, pending)
      if (pending.length > 0) {
        persist()
      } else if (raw !== null && valid && storedRaw !== null && !isEncryptedBlob(storedRaw)) {
        void writeEncryptedItem(AsyncStorage, STORAGE_KEY, raw).catch(() => {})
      }
    } catch {}
  })()
  return hydratePromise
}

const enqueue = (item: OutboxItem): void => {
  mirror = [...mirror, item]
  persist()
}

const peek = (): OutboxItem | null => mirror[0] ?? null

const dequeue = (id: string): void => {
  const next = mirror.filter((item) => item.id !== id)
  if (next.length === mirror.length) return
  mirror = next
  persist()
}

const updateById = (id: string, patch: Partial<OutboxItem>): void => {
  let changed = false
  mirror = mirror.map((item) => {
    if (item.id !== id) return item
    changed = true
    return { ...item, ...patch, id: item.id, kind: item.kind } as OutboxItem
  })
  if (changed) persist()
}

const all = (): OutboxItem[] => mirror

const isEmpty = (): boolean => mirror.length === 0

const clear = async (): Promise<void> => {
  clearGeneration += 1
  mirror = []
  try {
    await AsyncStorage.removeItem(STORAGE_KEY)
  } catch {}
}

export const outboxStore = {
  hydrate,
  enqueue,
  peek,
  dequeue,
  updateById,
  all,
  isEmpty,
  clear,
}

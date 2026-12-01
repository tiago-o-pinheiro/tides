import { useCallback, useEffect, useRef, useState } from 'react'
import { getQueryData, setQueryData, useQuery, type QueryKey } from '@tides/react-kit'
import { type Models } from '@tides/models'
import { apiClient, useAuth } from '../../../../core/services/auth'
import { affectFieldCache } from '../../../../core/services/cache'
import { isArrivalRecent } from '../components/affect-map/lib/arrival-recency'

export const AFFECT_FIELD_STALE_AFTER_MS = 6 * 60 * 60 * 1000

export const affectFieldKey = (userId: string): QueryKey => ['mood-entries', 'field', userId]

export type AffectFieldSource = 'none' | 'cache' | 'network'

export type AffectFieldState = {
  entries: readonly Models.AffectFieldEntry[]
  /** Inspectable only — §0.10 bans a caption explaining a missing thing, so this never renders. */
  truncated: boolean
  hasField: boolean
  source: AffectFieldSource
  revision: number
  isFirstPaint: boolean
  isLoading: boolean
  isRevalidating: boolean
  hasError: boolean
  newestEntryId: string | null
  newestCapturedAt: string | null
  shouldAnnounceArrival: boolean
  markArrivalAnnounced: () => void
}

type PaintedField = {
  field: Models.AffectField
  source: AffectFieldSource
  revision: number
  signature: string
}

const NO_ENTRIES: readonly Models.AffectFieldEntry[] = []

const EMPTY_FIELD: Models.AffectField = { entries: [], truncated: false }

const signatureOf = (field: Models.AffectField): string => {
  let hash = 0x811c9dc5
  for (const entry of field.entries) {
    const token = `${entry.id}:${entry.intensity}:${entry.moodSlot ?? 'x'}:${entry.capturedAt}`
    for (let index = 0; index < token.length; index += 1) {
      hash ^= token.charCodeAt(index)
      hash = Math.imul(hash, 0x01000193)
    }
  }
  return `${field.entries.length}:${field.truncated ? 1 : 0}:${hash >>> 0}`
}

const newestOf = (
  field: Models.AffectField | undefined,
): Models.AffectFieldEntry | null => {
  if (field === undefined) return null
  return field.entries[field.entries.length - 1] ?? null
}

export const useAffectField = (): AffectFieldState => {
  const { user } = useAuth()
  const userId = user?.id ?? null

  const [isCacheRead, setIsCacheRead] = useState(false)
  const [painted, setPainted] = useState<PaintedField | null>(null)
  const [announcedEntryId, setAnnouncedEntryId] = useState<string | null>(null)
  const networkFieldRef = useRef<Models.AffectField | null>(null)
  const announcedEntryIdRef = useRef<string | null>(null)
  announcedEntryIdRef.current = announcedEntryId

  useEffect(() => {
    setIsCacheRead(false)
    setPainted(null)
    setAnnouncedEntryId(null)
    networkFieldRef.current = null
    if (userId === null) return

    let active = true

    const applyCache = (): void => {
      if (!active) return
      const cached = affectFieldCache.read()
      // The key is user-scoped, but the in-memory mirror outlives an account
      // switch until the next hydration completes, so ownership is re-checked
      // here rather than assumed.
      if (cached !== null && cached.userId === userId) {
        setPainted({
          field: cached.field,
          source: 'cache',
          revision: 1,
          signature: signatureOf(cached.field),
        })
        setAnnouncedEntryId(cached.lastAnnouncedEntryId)
        const isFresh = Date.now() - cached.fetchedAt < AFFECT_FIELD_STALE_AFTER_MS
        if (isFresh && getQueryData(affectFieldKey(userId)) === undefined) {
          setQueryData(affectFieldKey(userId), cached.field)
        }
      }
      setIsCacheRead(true)
    }

    if (affectFieldCache.isHydrated()) applyCache()
    else void affectFieldCache.whenHydrated().then(applyCache)

    return () => {
      active = false
    }
  }, [userId])

  const query = useQuery<Models.AffectField>({
    queryKey: affectFieldKey(userId ?? 'none'),
    enabled: isCacheRead && userId !== null,
    queryFn: async () => {
      const field = (await apiClient.get<Models.AffectField>('/mood-entries/field')) ?? EMPTY_FIELD
      networkFieldRef.current = field
      return field
    },
  })

  const { isSuccess, data } = query

  useEffect(() => {
    if (!isSuccess || data === undefined || userId === null) return
    const isFromNetwork = data === networkFieldRef.current
    const source: AffectFieldSource = isFromNetwork ? 'network' : 'cache'
    const signature = signatureOf(data)

    setPainted((previous) => {
      if (previous !== null && previous.signature === signature) {
        return previous.source === source ? previous : { ...previous, source }
      }
      return { field: data, source, revision: (previous?.revision ?? 0) + 1, signature }
    })

    // Only a response that actually arrived over the wire may move the
    // staleness clock; persisting store-resident data on every mount would
    // reset the 6h window to "time since You was last opened".
    if (!isFromNetwork) return
    const cached = affectFieldCache.read()
    affectFieldCache.write({
      userId,
      field: data,
      fetchedAt: Date.now(),
      lastAnnouncedEntryId:
        cached !== null && cached.userId === userId
          ? cached.lastAnnouncedEntryId
          : announcedEntryIdRef.current,
    })
  }, [isSuccess, data, userId])

  const newest = newestOf(painted?.field)
  const newestEntryId = newest?.id ?? null

  const markArrivalAnnounced = useCallback(() => {
    if (newestEntryId === null || userId === null) return
    setAnnouncedEntryId(newestEntryId)
    const cached = affectFieldCache.read()
    if (cached === null || cached.userId !== userId) return
    affectFieldCache.write({ ...cached, lastAnnouncedEntryId: newestEntryId })
  }, [newestEntryId, userId])

  const hasField = painted !== null

  return {
    entries: painted?.field.entries ?? NO_ENTRIES,
    truncated: painted?.field.truncated ?? false,
    hasField,
    source: painted?.source ?? 'none',
    revision: painted?.revision ?? 0,
    isFirstPaint: painted?.revision === 1,
    isLoading: !hasField && userId !== null && (!isCacheRead || query.isLoading),
    isRevalidating: hasField && query.isLoading,
    hasError: query.isError,
    newestEntryId,
    newestCapturedAt: newest?.capturedAt ?? null,
    shouldAnnounceArrival:
      newestEntryId !== null &&
      newestEntryId !== announcedEntryId &&
      isArrivalRecent(newest?.capturedAt),
    markArrivalAnnounced,
  }
}

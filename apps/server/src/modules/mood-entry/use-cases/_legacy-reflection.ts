export const LEGACY_REFLECTION_MAX_LENGTH = 500

/**
 * The first app version whose composer holds and sends the whole 5,000-character
 * reflection. Every earlier build cuts the reflection to its first 500 characters on
 * save, so the release that ships the longer composer must carry this version or a
 * later one; a lower number would let a shipped build's cut erase a long entry.
 */
export const UNTRUNCATED_REFLECTION_MIN_APP_VERSION = '1.3.0'

type StoredReflectionCheck = {
  stored: string
  incoming: string
  clientSendsUntruncatedReflection: boolean
}

/**
 * A shipped build re-saves `note.slice(0, 500)`, and Android's length filter can stop
 * one unit short so it never splits a surrogate pair. Whatever such a build sends for an
 * entry longer than it can hold was derived from a cut copy, so the stored text stands.
 * A newer build is trusted with any edit except the exact cut, which no person types.
 */
export const keepsStoredReflection = ({
  stored,
  incoming,
  clientSendsUntruncatedReflection,
}: StoredReflectionCheck): boolean => {
  if (stored.length <= LEGACY_REFLECTION_MAX_LENGTH) return false
  if (incoming.length > LEGACY_REFLECTION_MAX_LENGTH) return false
  if (!clientSendsUntruncatedReflection) return true
  return incoming.length >= LEGACY_REFLECTION_MAX_LENGTH - 1 && stored.startsWith(incoming)
}

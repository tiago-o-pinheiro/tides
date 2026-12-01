export const UNTRUNCATED_DREAM_MIN_APP_VERSION = '1.3.0'

export const keepsStoredDream = ({
  stored,
  incoming,
  clientSendsUntruncatedDream,
}: {
  stored: string
  incoming: string
  clientSendsUntruncatedDream: boolean
}): boolean => {
  if (stored.length <= 500 || incoming.length > 500) return false
  if (!clientSendsUntruncatedDream) return true
  return incoming.length >= 499 && stored.startsWith(incoming)
}

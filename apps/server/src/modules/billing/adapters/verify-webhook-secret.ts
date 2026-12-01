import { timingSafeEqual } from 'node:crypto'

// Fails closed: an unset expected secret rejects every request. The compare is
// constant-time to avoid leaking the secret through response timing; a length
// mismatch short-circuits (timingSafeEqual throws on unequal-length buffers).
export const isWebhookAuthorized = (
  header: string | undefined,
  expectedSecret: string | undefined,
): boolean => {
  if (!expectedSecret) return false
  if (typeof header !== 'string' || header.length === 0) return false

  const provided = Buffer.from(header)
  const expected = Buffer.from(expectedSecret)
  if (provided.length !== expected.length) return false

  return timingSafeEqual(provided, expected)
}

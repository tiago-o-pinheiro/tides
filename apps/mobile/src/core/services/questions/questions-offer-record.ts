import { questionsOfferCache, type PersistedQuestionsOffer } from '../cache'

type Listener = () => void

const listeners = new Set<Listener>()

const heldFor = (userId: string): PersistedQuestionsOffer | null => {
  const stored = questionsOfferCache.read()
  return stored !== null && stored.userId === userId ? stored : null
}

const amend = (
  userId: string,
  change: Partial<PersistedQuestionsOffer>,
): PersistedQuestionsOffer => {
  const held = heldFor(userId)
  const amended: PersistedQuestionsOffer = {
    userId,
    youOpenCount: held?.youOpenCount ?? 0,
    declinedAt: held?.declinedAt ?? null,
    keptAt: held?.keptAt ?? null,
    ...change,
  }
  questionsOfferCache.write(amended)
  for (const listener of listeners) listener()
  return amended
}

export const readQuestionsOfferRecord = heldFor

export const countQuestionsOfferOpening = (userId: string): PersistedQuestionsOffer =>
  amend(userId, { youOpenCount: (heldFor(userId)?.youOpenCount ?? 0) + 1 })

/**
 * "Not now" — the one act that quiets the offer for a cycle. Entering the flow
 * and leaving it unfinished deliberately costs nothing: Tides keeps nothing from
 * an abandoned pass, so silencing the offer on it would take the question away
 * and store no answer (Tiago, on device, 2026-09-09).
 *
 * It touches nothing consent ever reads. A decline recorded as a consent
 * standing would be `'refused'` in every way that matters and could never be
 * re-solicited (H1/H2); this is a cadence dismissal, not a consent act.
 */
export const declineQuestionsOffer = (userId: string): void => {
  amend(userId, { declinedAt: new Date().toISOString() })
}

/**
 * A set kept on this device. The server says the same thing through
 * `respondedAt`, but only once the response has actually landed — and the
 * response goes through the outbox, so offline that can be hours or days away.
 * Without a local moment the offer returns the instant the flow closes, which
 * reads as the answers having been lost.
 */
export const markQuestionsSetKept = (userId: string): void => {
  amend(userId, { keptAt: new Date().toISOString() })
}

export const subscribeQuestionsOfferRecord = (listener: Listener): (() => void) => {
  listeners.add(listener)
  return () => {
    listeners.delete(listener)
  }
}

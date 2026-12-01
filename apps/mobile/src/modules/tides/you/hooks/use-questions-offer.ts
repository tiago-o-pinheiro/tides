import { useCallback, useEffect, useRef, useState } from 'react'
import { questions } from '@tides/styleguide'
import { useAuth } from '../../../../core/services/auth'
import { isQuestionsEnabled } from '../../../../core/services/questions/questions-enabled'
import {
  countQuestionsOfferOpening,
  declineQuestionsOffer,
  readQuestionsOfferRecord,
  subscribeQuestionsOfferRecord,
} from '../../../../core/services/questions/questions-offer-record'
import {
  questionsOfferCache,
  type PersistedQuestionsOffer,
} from '../../../../core/services/cache'
import { useQuestionsConsent } from '../../hooks/use-questions-consent'
import { useQuestionsState } from '../../hooks/use-questions-state'
import { isUnderSixteen } from '../lib/is-under-sixteen'
import { useAffectField } from './use-affect-field'

export const FIRST_OFFERED_OPENING = 2
export const CYCLES_A_DECLINE_COSTS = 1

const MS_PER_DAY = 24 * 60 * 60 * 1000
const CYCLE_MS = questions.freshnessDays * MS_PER_DAY

type QuestionsOfferState = {
  visible: boolean
  /**
   * The intro is the consent act, so it must mirror the server's write gate
   * (`standing === 'granted'`) rather than whether a set is held. Answers can
   * outlive the decision record — an Art. 21 erasure keeps them, and rows
   * written before the consent column read as never-asked — and keying off the
   * answers would open such a user straight on item 0 with no consent surface,
   * then drop everything they wrote on a 403.
   */
  showIntro: boolean
  /**
   * "Not now" — the only refusal that quiets the offer for a cycle. Opening the
   * flow and leaving it unfinished spends nothing: nothing is kept from an
   * abandoned pass, so quieting the offer on one would take the question away
   * and store no answer.
   */
  dismiss: () => void
}

// An unreadable moment reads as long past, so a corrupted blob returns the offer
// rather than silencing it forever.
const elapsedSince = (moment: string, now: number): number => {
  const at = Date.parse(moment)
  return Number.isNaN(at) ? Number.POSITIVE_INFINITY : now - at
}

const isSetStale = (keptAt: string | null, now: number): boolean =>
  keptAt === null || elapsedSince(keptAt, now) >= CYCLE_MS

const isDeclineHolding = (declinedAt: string | null, now: number): boolean =>
  declinedAt !== null &&
  elapsedSince(declinedAt, now) < CYCLE_MS * CYCLES_A_DECLINE_COSTS

export const useQuestionsOffer = (): QuestionsOfferState => {
  const { user } = useAuth()
  const userId = user?.id ?? null
  const { hasField, isLoading } = useAffectField()
  const questionsState = useQuestionsState()
  // The act lives inside the flow again, so a never-ask is a door rather than a
  // wall: the offer stands, and the explanation surface it opens is where the
  // consent is given. Only a refusal stops here, and it stops silently — nothing
  // on You names the predicate (spec §5.7, §5.9).
  const consent = useQuestionsConsent()

  const [record, setRecord] = useState<PersistedQuestionsOffer | null>(null)
  const countedRef = useRef<string | null>(null)

  const drawing = hasField && !isLoading
  // The device knows nothing about a set kept on another device or before a
  // reinstall, and offering there inside the freshness window is the re-ask
  // §2.3 forbids. The server's answer is therefore a precondition of the offer,
  // not a filter applied after it.
  // Named here as well as in the two hooks that fetch, because a dark feature
  // must not be one deleted `enabled` away from rendering its own offer.
  const offerable =
    isQuestionsEnabled(user) &&
    drawing &&
    questionsState.isResolved &&
    consent.standing !== 'refused'

  useEffect(() => {
    setRecord(null)
    countedRef.current = null
  }, [userId])

  // Every write to the record goes through the one writer and arrives here,
  // including the one made from the commit path while this hook is behind the
  // questionnaire. Without it a kept set would only quiet the offer on the next
  // mount, and the offer would be back on You the moment the flow closed.
  useEffect(() => {
    if (userId === null) return
    return subscribeQuestionsOfferRecord(() => {
      setRecord(readQuestionsOfferRecord(userId))
    })
  }, [userId])

  // An opening is counted only once the portrait is actually there. A mount that
  // never painted a drawing — because the field is still loading, or because
  // there is nothing to draw — cannot spend an opening (spec §16).
  useEffect(() => {
    if (userId === null || !offerable || countedRef.current === userId) return
    countedRef.current = userId

    let active = true
    const count = (): void => {
      if (!active) return
      setRecord(countQuestionsOfferOpening(userId))
    }

    if (questionsOfferCache.isHydrated()) count()
    else void questionsOfferCache.whenHydrated().then(count)

    return () => {
      active = false
    }
  }, [userId, offerable])

  const dismiss = useCallback(() => {
    if (userId === null) return
    declineQuestionsOffer(userId)
  }, [userId])

  const now = Date.now()
  const visible =
    offerable &&
    record !== null &&
    record.youOpenCount >= FIRST_OFFERED_OPENING &&
    isSetStale(questionsState.respondedAt, now) &&
    isSetStale(record.keptAt, now) &&
    !isDeclineHolding(record.declinedAt, now) &&
    !isUnderSixteen(user?.birthDate)

  return { visible, showIntro: consent.standing !== 'granted', dismiss }
}

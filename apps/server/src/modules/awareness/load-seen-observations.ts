import type { FastifyBaseLogger } from 'fastify'
import type { SupportedLocale } from '@tides/translations'
import type { AwarenessRepository } from '@tides/awareness-engine'
import {
  inViewOrder,
  isAwarenessActiveFor,
  loadSurfacedImpressions,
  type AwarenessViewDeps,
} from './build-awareness-view'
import { renderObservation, type RenderedObservation } from './render-impression'
import { ConfirmedObservationsRepository } from './repositories/confirmed-observations.repository'
import { loadEvidenceEntries } from './repositories/awareness-events.repository'
import { PrismaAwarenessConsentRepository } from './repositories/awareness-consent.repository'
import { awarenessConfig } from '../../services/awareness/config'

export const SEEN_OBSERVATIONS_MAX = 3

type SeenObservationDeps = Pick<AwarenessViewDeps, 'consents' | 'featureEnabled' | 'loadEvidenceEntries' | 'now'> & {
  readonly repository: Pick<AwarenessRepository, 'loadHypotheses' | 'loadClaims'>
}

export const defaultSeenObservationDeps = (): SeenObservationDeps => ({
  repository: new ConfirmedObservationsRepository(),
  consents: new PrismaAwarenessConsentRepository(),
  featureEnabled: awarenessConfig.enabled,
  loadEvidenceEntries,
  now: () => new Date(),
})

export const loadSeenObservations = async (
  userId: string,
  locale: SupportedLocale,
  today: string,
  log?: FastifyBaseLogger | undefined,
  deps: SeenObservationDeps = defaultSeenObservationDeps(),
): Promise<RenderedObservation[]> => {
  try {
    if (!(await isAwarenessActiveFor(deps, userId))) return []
    const { keptShown } = await loadSurfacedImpressions(deps, userId)
    const affirmed = keptShown.filter((kept) => kept.surfaced.state === 'confirmed')
    return inViewOrder(affirmed)
      .slice(0, SEEN_OBSERVATIONS_MAX)
      .map((impression) => renderObservation(impression, locale, today))
      .filter((observation) => observation.sentence.length > 0)
  } catch (err) {
    log?.warn({ err }, '[reply:answer] seen observations unavailable')
    return []
  }
}

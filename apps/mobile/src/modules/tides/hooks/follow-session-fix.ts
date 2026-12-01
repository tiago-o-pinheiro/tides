import { Models } from '@tides/models'
import { apiClient, authStore } from '../../../core/services/auth'
import { withOutboundCoords } from '../../../core/services/outbound-coords'
import { outboxStore, patchMeOptimistic } from '../../../core/services/outbox'
import type { WeatherAnchor } from '../lib/live-coords'
import { cityOf, distanceKm, sameCityName, type ResolvedPlace } from '../lib/place-label'
import { writtenWhereOf, type WrittenWhere } from '../lib/written-where'
import { getLocalDayRange } from './use-local-day-range'
import { applyUpdatedEntry } from './use-update-entry'

export type SavedEntryRef =
  | { kind: 'created'; entryId: string }
  | { kind: 'queued'; outboxId: string }

export type SessionFix = {
  anchor: Promise<WeatherAnchor | null>
  place: Promise<ResolvedPlace | null>
}

type FollowSessionFixArgs = {
  saved: SavedEntryRef
  anchoredAtSave: boolean
  placedAtSave: boolean
  capturedAt: string
  fix: SessionFix
}

const PROFILE_FOLLOW_DISTANCE_KM = 30

type LateAnchor = Partial<WeatherAnchor> & WrittenWhere

const reanchorCreatedEntry = async (entryId: string, anchor: LateAnchor): Promise<void> => {
  const updated = await apiClient.patch<Models.MoodEntry, Models.UpdateMoodEntryInput>(
    `/mood-entries/${entryId}`,
    withOutboundCoords(anchor),
    { params: getLocalDayRange() },
  )
  applyUpdatedEntry(updated)
}

const anchorQueuedCreate = (outboxId: string, anchor: LateAnchor): void => {
  const queued = outboxStore.all().find((item) => item.id === outboxId)
  if (queued?.kind !== 'mood-create') return
  outboxStore.updateById(outboxId, {
    payload: withOutboundCoords({ ...queued.payload, ...anchor }),
  })
}

const completeCreatedEntryPlace = async (
  entryId: string,
  placeLabel: string,
  anchor: WeatherAnchor,
): Promise<void> => {
  const updated = await apiClient.patch<Models.MoodEntry, Models.UpdateMoodEntryInput>(
    `/mood-entries/${entryId}`,
    withOutboundCoords({
      placeLabel,
      placeLat: anchor.weatherLat,
      placeLng: anchor.weatherLng,
    }),
    { params: getLocalDayRange() },
  )
  applyUpdatedEntry(updated)
}

const completeSavedEntryPlace = (
  saved: SavedEntryRef,
  placeLabel: string,
  anchor: WeatherAnchor,
): void => {
  if (saved.kind === 'queued') {
    anchorQueuedCreate(saved.outboxId, { placeLabel })
    return
  }
  void completeCreatedEntryPlace(saved.entryId, placeLabel, anchor).catch(() => {})
}

const anchorSavedEntry = (saved: SavedEntryRef, anchor: LateAnchor): void => {
  if (saved.kind === 'queued') {
    anchorQueuedCreate(saved.outboxId, anchor)
    return
  }
  void reanchorCreatedEntry(saved.entryId, anchor).catch(() => {})
}

const isAnotherPlace = (
  profile: Models.User,
  liveLabel: string,
  anchor: WeatherAnchor,
): boolean => {
  const { locationLabel, locationLat, locationLng } = profile
  if (!locationLabel || locationLat === null || locationLng === null) return true
  if (!sameCityName(cityOf(locationLabel), cityOf(liveLabel))) return true
  const distanceKmFromProfile = distanceKm(
    { latitude: locationLat, longitude: locationLng },
    { latitude: anchor.weatherLat, longitude: anchor.weatherLng },
  )
  return distanceKmFromProfile > PROFILE_FOLLOW_DISTANCE_KM
}

const adoptLivePlace = (place: ResolvedPlace | null, anchor: WeatherAnchor): void => {
  if (place?.source !== 'live') return
  const profile = authStore.getState().user
  if (!profile || !isAnotherPlace(profile, place.label, anchor)) return
  void patchMeOptimistic({
    locationLabel: place.label,
    locationLat: anchor.weatherLat,
    locationLng: anchor.weatherLng,
  })
}

export const followSessionFix = ({
  saved,
  anchoredAtSave,
  placedAtSave,
  capturedAt,
  fix,
}: FollowSessionFixArgs): void => {
  void fix.anchor
    .then(async (anchor) => {
      if (!anchor) return
      const place = await fix.place
      const writtenWhere = writtenWhereOf(anchor, place, capturedAt)
      if (!anchoredAtSave) {
        anchorSavedEntry(saved, { ...anchor, ...writtenWhere })
      } else if (!placedAtSave && writtenWhere.placeLabel !== undefined) {
        completeSavedEntryPlace(saved, writtenWhere.placeLabel, anchor)
      }
      adoptLivePlace(place, anchor)
    })
    .catch(() => {})
}

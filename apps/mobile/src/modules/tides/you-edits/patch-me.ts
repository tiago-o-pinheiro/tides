
import { Models } from '@tides/models'
import { apiClient, authStore } from '../../../core/services/auth'
import { withOutboundCoords } from '../../../core/services/outbound-coords'

type PatchMeBody = Partial<{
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
  aiReflectionsEnabled: boolean
  resurfacingEnabled: boolean
  dreamJournalEnabled: boolean
  astrologyEnabled: boolean
  reflectionLens: Models.ReflectionLens
}>

export const patchMe = async (body: PatchMeBody): Promise<Models.User> => {
  const updated = await apiClient.patch<Models.User>('/me', withOutboundCoords(body))
  authStore.setAuthed(updated)
  return updated
}

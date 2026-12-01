import { type Models } from '@tides/models'
import { apiClient } from '../../../core/services/auth'

export const fetchAwarenessView = (localDay: string): Promise<Models.AwarenessView> =>
  apiClient.get<Models.AwarenessView>('/awareness', { params: { localDay } })

export const postAwarenessClaim = (
  localDay: string,
  input: Models.AwarenessClaimInput,
  signal: AbortSignal,
): Promise<Models.AwarenessView> =>
  apiClient.post<Models.AwarenessView, Models.AwarenessClaimInput>('/awareness/claims', input, {
    params: { localDay },
    signal,
  })

export const postAwarenessConsent = (input: Models.AwarenessConsentInput): Promise<Models.AwarenessView> =>
  apiClient.post<Models.AwarenessView, Models.AwarenessConsentInput>('/awareness/consent', input)

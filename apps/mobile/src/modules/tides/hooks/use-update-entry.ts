import { invalidateQueries, setQueryData, useMutation } from '@tides/react-kit'
import { Models } from '@tides/models'
import { apiClient } from '../../../core/services/auth'
import { withOutboundCoords } from '../../../core/services/outbound-coords'
import { invalidateEchoesReads } from '../echoes/hooks/echoes-query-keys'
import { replaceJourneyEntry } from './journey-list-cache'
import { getLocalDayRange } from './use-local-day-range'

type UpdateInput = {
  id: string
  payload: Models.UpdateMoodEntryInput
}

export const applyUpdatedEntry = (updated: Models.MoodEntry): void => {
  invalidateEchoesReads(updated.userId)
  invalidateQueries(['mood-entries'])
  setQueryData(['mood-entries', 'today', getLocalDayRange().from], updated)
  replaceJourneyEntry(updated.id, updated)
}

export const useUpdateEntry = () =>
  useMutation<UpdateInput, Models.MoodEntry>({
    mutationFn: ({ id, payload }) =>
      apiClient.patch<Models.MoodEntry, Models.UpdateMoodEntryInput>(
        `/mood-entries/${id}`,
        withOutboundCoords(payload),
        { params: { ...getLocalDayRange(), withCaptureHour: true } },
      ),
    onSuccess: applyUpdatedEntry,
  })

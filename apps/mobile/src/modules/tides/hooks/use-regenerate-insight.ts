import { invalidateQueries, useMutation } from '@tides/react-kit'
import { apiClient } from '../../../core/services/auth'

type RegenerateInput = {
  moodEntryId: string
}

export const useRegenerateInsight = () =>
  useMutation<RegenerateInput, void>({
    mutationFn: async ({ moodEntryId }) => {
      await apiClient.post<void, RegenerateInput>('/insights/regenerate', {
        moodEntryId,
      })
    },
    onSuccess: (_output, { moodEntryId }) => {
      invalidateQueries(['insight', moodEntryId])
    },
  })

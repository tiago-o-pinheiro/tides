import { type Models } from '@tides/models'
import { setQueryData } from '@tides/react-kit'
import { apiClient, authStore } from '../auth'
import { questionsStateKey } from '../../../modules/tides/hooks/questions-state-key'

// Awaited rather than queued, unlike the answers: the decision has to be on the
// server before any later write is allowed, and the surface that records it is
// the only one in a position to tell the person it did not land.
export const recordQuestionsConsent = async (
  input: Models.RecordQuestionsConsentInput,
): Promise<Models.QuestionsState> => {
  const state = await apiClient.post<
    Models.QuestionsState,
    Models.RecordQuestionsConsentInput
  >('/questions/consent', input)

  const userId = authStore.getState().user?.id
  if (userId) setQueryData(questionsStateKey(userId), state)

  return state
}

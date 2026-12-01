import { useQuery } from '@tides/react-kit'
import { type Models } from '@tides/models'
import { apiClient, useAuth } from '../../../core/services/auth'
import { isQuestionsEnabled } from '../../../core/services/questions/questions-enabled'
import { questionsStateKey } from './questions-state-key'
import { UNKNOWN_QUESTIONS_STATE } from './use-questions-state'

export type QuestionsConsentView = {
  /** never-asked, refused or granted — three positions, never two plus a default. */
  standing: Models.QuestionsConsentStanding
  /** The server has spoken at least once this session. False while disabled, loading or errored. */
  isResolved: boolean
}

// A second reader of the same query key rather than a fifth value on
// useQuestionsState: the answers view and the consent view are read by different
// surfaces, and the store hands both the one response it already holds.
export const useQuestionsConsent = (): QuestionsConsentView => {
  const { user } = useAuth()
  const userId = user?.id ?? null

  const query = useQuery<Models.QuestionsState>({
    queryKey: questionsStateKey(userId ?? 'none'),
    enabled: userId !== null && isQuestionsEnabled(user),
    queryFn: async () =>
      (await apiClient.get<Models.QuestionsState>('/questions/state')) ??
      UNKNOWN_QUESTIONS_STATE,
  })

  const state =
    query.isSuccess && query.data !== undefined ? query.data : UNKNOWN_QUESTIONS_STATE

  return { standing: state.consentStanding, isResolved: query.isSuccess }
}

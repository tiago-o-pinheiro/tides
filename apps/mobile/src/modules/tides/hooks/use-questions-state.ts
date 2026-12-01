import { useQuery } from '@tides/react-kit'
import { type Models } from '@tides/models'
import { apiClient, useAuth } from '../../../core/services/auth'
import { isQuestionsEnabled } from '../../../core/services/questions/questions-enabled'
import { questionsStateKey } from './questions-state-key'

export type QuestionsStateView = {
  /** Whether Tides is holding a kept response. The answers themselves never come back. */
  holdsAnswers: boolean
  /** The one sanctioned number: how many items were answered rather than passed. */
  answeredItemCount: number
  /** When the held set was kept — the age staleness is derived from. Null when nothing is held. */
  respondedAt: string | null
  /** The server has spoken at least once this session. False while disabled, loading or errored. */
  isResolved: boolean
}

// Fail-closed while the server has not spoken: `never-asked` is the standing a
// caller may act on least, so nothing is offered on the strength of a value the
// server never sent.
export const UNKNOWN_QUESTIONS_STATE: Models.QuestionsState = {
  holdsAnswers: false,
  answeredItemCount: 0,
  respondedAt: null,
  consentStanding: 'never-asked',
  consentDecidedAt: null,
  consentVersion: null,
}

export const useQuestionsState = (): QuestionsStateView => {
  const { user } = useAuth()
  const userId = user?.id ?? null

  // The fetch is gated, not just the render: a dark server has no /questions
  // route to answer, so reaching for one is a request that can only 404.
  const query = useQuery<Models.QuestionsState>({
    queryKey: questionsStateKey(userId ?? 'none'),
    enabled: userId !== null && isQuestionsEnabled(user),
    queryFn: async () =>
      (await apiClient.get<Models.QuestionsState>('/questions/state')) ??
      UNKNOWN_QUESTIONS_STATE,
  })

  // Read through `isSuccess` rather than `data`: the store keeps a successful
  // entry alive across mounts, and a disabled call site that read `data`
  // directly would report a resolved state it never asked for.
  const state =
    query.isSuccess && query.data !== undefined ? query.data : UNKNOWN_QUESTIONS_STATE

  return {
    holdsAnswers: state.holdsAnswers,
    answeredItemCount: state.answeredItemCount,
    // A moment reported beside an absent set would make nothing-held look
    // freshly answered, which suppresses the offer rather than showing it.
    respondedAt: state.holdsAnswers ? state.respondedAt : null,
    isResolved: query.isSuccess,
  }
}

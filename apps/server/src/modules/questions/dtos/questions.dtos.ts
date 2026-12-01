import {
  QuestionsState,
  RecordQuestionResponseInput,
  RecordQuestionsConsentInput,
} from '../schemas/questions.schema'

export const GetQuestionsStateDto = {
  tags: ['Questions'],
  description:
    'Report the consent standing, whether Tides holds a response to the questions, and how many items were answered. The answers themselves are never read back.',
  response: { 200: QuestionsState },
} as const

export const RecordQuestionsConsentDto = {
  tags: ['Questions'],
  description:
    "Record the authenticated user's onboarding decision about the questions, and the version of the wording they read. A repeat of the same decision under the same wording leaves the stored moment alone.",
  body: RecordQuestionsConsentInput,
  response: { 200: QuestionsState },
} as const

export const RecordQuestionResponseDto = {
  tags: ['Questions'],
  description:
    "Record the authenticated user's end-of-flow act. Refused unless a granted consent is already stored. The kept response replaces any set already held, so one set is held at a time and it is always the current one.",
  body: RecordQuestionResponseInput,
  response: { 200: QuestionsState },
} as const

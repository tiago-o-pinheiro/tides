import { Value } from '@sinclair/typebox/value'
import { Models } from '@tides/models'
import { toQuestionsState } from '../adapters/questions-consent.adapter'
import { toHeldAnswersState } from '../adapters/stored-answers.adapter'
import { QuestionSetResponseRepository } from '../repositories/question-set-response.repository'
import { ReadQuestionsConsentUseCase } from './read-questions-consent.use-case'

export class GetQuestionsStateUseCase {
  private readonly questionSetResponseRepository = new QuestionSetResponseRepository()

  execute = async (userId: string): Promise<Models.QuestionsState> => {
    const rows = await this.questionSetResponseRepository.forUser(userId)
    const consent = await new ReadQuestionsConsentUseCase().execute(userId)
    return Value.Encode(
      Models.QuestionsState,
      toQuestionsState(toHeldAnswersState(rows), consent),
    )
  }
}

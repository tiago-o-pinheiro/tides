import { Value } from '@sinclair/typebox/value'
import { Models } from '@tides/models'
import { UserRepository } from '../../auth/repositories/user.repository'
import { RecordQuestionsConsentInput } from '../schemas/questions.schema'
import { GetQuestionsStateUseCase } from './get-questions-state.use-case'
import { ReadQuestionsConsentUseCase } from './read-questions-consent.use-case'

export class RecordQuestionsConsentUseCase {
  private readonly userRepository = new UserRepository()

  execute = async (
    userId: string,
    payload: Models.RecordQuestionsConsentInput,
  ): Promise<Models.QuestionsState> => {
    const input = Value.Decode(RecordQuestionsConsentInput, payload)
    const held = await new ReadQuestionsConsentUseCase().execute(userId)

    // A repeat of the same decision under the same wording leaves the stored
    // moment alone. The moment worth demonstrating is the first one; a retry, a
    // reinstall or a second tap must not move it forward.
    const repeatsWhatIsHeld =
      held.standing === input.decision && held.version === input.consentVersion

    if (!repeatsWhatIsHeld) {
      await this.userRepository.update({
        where: { id: userId },
        data: {
          questionsConsentAt: new Date(),
          questionsConsentVersion: input.consentVersion,
          questionsConsentDecision: input.decision,
        },
      })
    }

    return new GetQuestionsStateUseCase().execute(userId)
  }
}

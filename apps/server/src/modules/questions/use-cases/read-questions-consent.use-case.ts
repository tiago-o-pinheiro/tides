import { UserRepository } from '../../auth/repositories/user.repository'
import {
  readConsentRecord,
  type QuestionsConsentRecord,
} from '../adapters/questions-consent.adapter'

export class ReadQuestionsConsentUseCase {
  private readonly userRepository = new UserRepository()

  execute = async (userId: string): Promise<QuestionsConsentRecord> => {
    const user = await this.userRepository.getUnique({
      where: { id: userId },
      select: {
        questionsConsentAt: true,
        questionsConsentVersion: true,
        questionsConsentDecision: true,
      },
    })
    return readConsentRecord(user)
  }
}

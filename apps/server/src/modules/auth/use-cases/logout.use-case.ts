import { SessionRepository } from '../repositories/session.repository'

export class LogoutUseCase {
  private readonly sessionRepository = new SessionRepository()

  execute = async (userId: string): Promise<void> => {
    const now = new Date()
    await this.sessionRepository.transaction(async (tx) => {
      await tx.session.updateMany({
        where: { userId, revokedAt: null },
        data: { revokedAt: now },
      })
      await tx.user.update({
        where: { id: userId },
        data: { tokenVersion: { increment: 1 } },
      })
    })
  }
}

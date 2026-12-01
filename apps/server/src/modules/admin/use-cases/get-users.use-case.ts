import type { Models } from '@tides/models'
import { AdminUsersRepository } from '../repositories/admin-users.repository'
import { type AdminUsers } from '../schemas/admin.schema'

export class GetUsersUseCase {
  private readonly repository = new AdminUsersRepository()

  execute = async (query: Models.AdminUsersQuery): Promise<AdminUsers> => {
    const limit = query.limit ?? 50
    const offset = query.offset ?? 0
    const { rows: records, total } = await this.repository.getPage(
      { ...query, limit, offset },
      new Date(),
    )
    const rows = records.map((record) => ({
      ...record,
      createdAt: record.createdAt.toISOString(),
      onboardedAt: record.onboardedAt?.toISOString() ?? null,
      lastActiveAt: record.lastActiveAt?.toISOString() ?? null,
      lastSignedInAt: record.lastSignedInAt?.toISOString() ?? null,
      lastCheckInAt: record.lastCheckInAt?.toISOString() ?? null,
    }))
    return { rows, total, limit, offset }
  }
}

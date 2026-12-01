import type { Models } from '@tides/models'
import { adminApi } from './api'
import { stampReceipt } from './sync/sync-time'

const received = async <T>(request: Promise<T>): Promise<T> => stampReceipt(await request)

export const adminQueries = {
  pulse: { queryKey: ['admin', 'pulse'], queryFn: adminApi.pulse },
  growth: (range: Models.AdminRange) => ({
    queryKey: ['admin', 'growth', String(range)],
    queryFn: () => adminApi.growth({ range }),
  }),
  cohorts: (weeks: number) => ({
    queryKey: ['admin', 'cohorts', String(weeks)],
    queryFn: () => adminApi.cohorts({ weeks }),
  }),
  retention: { queryKey: ['admin', 'retention'], queryFn: () => received(adminApi.retention()) },
  engagement: (range: Models.AdminRange) => ({
    queryKey: ['admin', 'engagement', String(range)],
    queryFn: () => adminApi.engagement({ range }),
  }),
  features: { queryKey: ['admin', 'features'], queryFn: adminApi.features },
  aiUsage: (range: Models.AdminRange) => ({
    queryKey: ['admin', 'ai-usage', String(range)],
    queryFn: () => adminApi.aiUsage({ range }),
  }),
  clients: { queryKey: ['admin', 'clients'], queryFn: adminApi.clients },
  flags: { queryKey: ['admin', 'flags'], queryFn: adminApi.flags },
  exploration: (query: Required<Models.AdminExplorationQuery>) => ({
    queryKey: ['admin', 'exploration', query.days.toString(), query.language, query.basis],
    queryFn: () => adminApi.exploration(query),
  }),
  users: (query: Models.AdminUsersQuery) => ({
    queryKey: ['admin', 'users', JSON.stringify(query)],
    queryFn: () => received(adminApi.users(query)),
  }),
  accountTotal: {
    queryKey: ['admin', 'users', 'account-total'],
    queryFn: () => received(adminApi.users({ limit: 1 })),
  },
}

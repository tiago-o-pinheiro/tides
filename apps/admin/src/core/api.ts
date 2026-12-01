import { createHttpClient } from '@tides/http-client'
import type { Models } from '@tides/models'
import { env } from './env'
import { tokenStore } from './token-store'

const expiryListeners = new Set<() => void>()

export const onAuthExpired = (listener: () => void): (() => void) => {
  expiryListeners.add(listener)
  return () => expiryListeners.delete(listener)
}

const http = createHttpClient({
  baseURL: `${env.apiBaseUrl}/api`,
  getAccessToken: async () => tokenStore.get(),
  onRefreshNeeded: async () => {
    tokenStore.clear()
    expiryListeners.forEach((listener) => listener())
    return null
  },
})

export const adminApi = {
  authWithGoogle: (idToken: string): Promise<Models.AdminAuthResult> =>
    http.post<Models.AdminAuthResult>(
      '/admin/auth/google',
      { idToken },
      {
        ...({ __tidesSkipAuth: true } as unknown as Record<string, unknown>),
      },
    ),
  pulse: (): Promise<Models.AdminPulse> => http.get<Models.AdminPulse>('/admin/pulse'),
  growth: (query: Models.AdminRangeQuery): Promise<Models.AdminGrowth> =>
    http.get<Models.AdminGrowth>('/admin/growth', { params: query }),
  cohorts: (query: Models.AdminCohortsQuery): Promise<Models.AdminCohorts> =>
    http.get<Models.AdminCohorts>('/admin/cohorts', { params: query }),
  retention: (): Promise<Models.AdminRetention> =>
    http.get<Models.AdminRetention>('/admin/retention'),
  engagement: (query: Models.AdminRangeQuery): Promise<Models.AdminEngagement> =>
    http.get<Models.AdminEngagement>('/admin/engagement', { params: query }),
  features: (): Promise<Models.AdminFeatures> => http.get<Models.AdminFeatures>('/admin/features'),
  aiUsage: (query: Models.AdminRangeQuery): Promise<Models.AdminAiUsage> =>
    http.get<Models.AdminAiUsage>('/admin/ai-usage', { params: query }),
  clients: (): Promise<Models.AdminClients> => http.get<Models.AdminClients>('/admin/clients'),
  flags: (): Promise<Models.AdminFlags> => http.get<Models.AdminFlags>('/admin/flags'),
  exploration: (query: Models.AdminExplorationQuery): Promise<Models.AdminExploration> =>
    http.get<Models.AdminExploration>('/admin/exploration', { params: query }),
  users: (query: Models.AdminUsersQuery = {}): Promise<Models.AdminUsers> =>
    http.get<Models.AdminUsers>('/admin/users', { params: query }),
}

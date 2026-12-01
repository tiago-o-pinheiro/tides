import { type Models } from '@tides/models'

type ProviderName = {
  userId: string
  name: string
}

let providerName: ProviderName | null = null

export const noteProviderName = (userId: string, name: string | null | undefined): void => {
  const trimmed = name?.trim() ?? ''
  providerName = trimmed.length > 0 ? { userId, name: trimmed } : null
}

export const isNameFromProvider = (user: Pick<Models.User, 'id' | 'name'> | null | undefined): boolean =>
  providerName !== null &&
  user != null &&
  user.id === providerName.userId &&
  (user.name ?? '').trim() === providerName.name

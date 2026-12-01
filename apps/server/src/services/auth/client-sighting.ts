import { parseClientCapabilities } from '../../core/client-capability/client-capability'
import { ClientSightingRepository } from '../../modules/auth/repositories/client-sighting.repository'

type HeaderBag = Record<string, string | string[] | undefined>

export type ClientSighting = { platform: 'ios' | 'android'; appVersion: string }

const APP_VERSION_PATTERN = /^\d{1,4}\.\d{1,4}\.\d{1,4}$/

const clientSightingRepository = new ClientSightingRepository()

const sightedPlatform = (platform: string | undefined): ClientSighting['platform'] | null => {
  if (platform === 'ios' || platform === 'android') return platform
  return null
}

export const readClientSighting = (headers: HeaderBag): ClientSighting | null => {
  const { platform, appVersion } = parseClientCapabilities(headers)
  const sighted = sightedPlatform(platform)
  if (sighted === null || appVersion === undefined || !APP_VERSION_PATTERN.test(appVersion)) {
    return null
  }
  return { platform: sighted, appVersion }
}

export const recordClientSighting = (userId: string, headers: HeaderBag): void => {
  const sighting = readClientSighting(headers)
  if (sighting === null) return
  clientSightingRepository
    .upsert({
      where: { userId_platform_appVersion: { userId, ...sighting } },
      create: { userId, ...sighting },
      update: { lastSeenAt: new Date() },
    })
    .catch(() => {})
}

import type { FastifyInstance } from 'fastify'
import {
  CAPABILITY_HEADERS,
  CAPABILITY_HEADER_MAX_LENGTH,
  PLATFORM_FEATURE_NAMES,
  type PlatformFeatureName,
} from '@tides/models'

export type ClientCapabilities = {
  declared: boolean
  features: ReadonlySet<PlatformFeatureName>
  platform?: string
  appVersion?: string
}

type HeaderBag = Record<string, string | string[] | undefined>

const UNDECLARED: ClientCapabilities = Object.freeze({
  declared: false,
  features: new Set<PlatformFeatureName>(),
})

const KNOWN_FEATURES: ReadonlySet<string> = new Set(PLATFORM_FEATURE_NAMES)

const readHeader = (headers: HeaderBag, name: string): string | undefined => {
  const raw = headers[name.toLowerCase()]
  if (raw === undefined) return undefined
  return Array.isArray(raw) ? raw.join(',') : raw
}

const boundedFeatureTokens = (raw: string): string[] => {
  const overflowed = raw.length > CAPABILITY_HEADER_MAX_LENGTH
  const tokens = raw.slice(0, CAPABILITY_HEADER_MAX_LENGTH).split(',')
  return overflowed ? tokens.slice(0, -1) : tokens
}

const boundedLabel = (raw: string | undefined): string | undefined => {
  if (raw === undefined) return undefined
  const trimmed = raw.trim().slice(0, CAPABILITY_HEADER_MAX_LENGTH)
  return trimmed.length > 0 ? trimmed : undefined
}

export const parseClientCapabilities = (headers: HeaderBag): ClientCapabilities => {
  const rawFeatures = readHeader(headers, CAPABILITY_HEADERS.features)
  if (rawFeatures === undefined) return UNDECLARED

  const features = new Set<PlatformFeatureName>()
  for (const token of boundedFeatureTokens(rawFeatures)) {
    const name = token.trim()
    if (KNOWN_FEATURES.has(name)) features.add(name as PlatformFeatureName)
  }

  const platform = boundedLabel(readHeader(headers, CAPABILITY_HEADERS.platform))
  const appVersion = boundedLabel(readHeader(headers, CAPABILITY_HEADERS.appVersion))
  return {
    declared: true,
    features,
    ...(platform !== undefined ? { platform } : {}),
    ...(appVersion !== undefined ? { appVersion } : {}),
  }
}

export const clientSupports = (
  request: { clientCapabilities?: ClientCapabilities | null | undefined },
  feature: PlatformFeatureName,
): boolean => {
  const capabilities = request.clientCapabilities
  if (capabilities == null || !capabilities.declared) return true
  return capabilities.features.has(feature)
}

const versionParts = (version: string): number[] =>
  version.split('.').map((part) => Number.parseInt(part, 10) || 0)

/**
 * An undeclared client, or one whose version does not parse, is never "at least" any
 * version: callers use this to decide whether a client can be trusted with a newer
 * contract, and the safe answer for an unknown build is the shipped one.
 */
export const clientAppVersionAtLeast = (
  request: { clientCapabilities?: ClientCapabilities | null | undefined },
  minimum: string,
): boolean => {
  const appVersion = request.clientCapabilities?.appVersion
  if (appVersion === undefined) return false
  const actual = versionParts(appVersion)
  const floor = versionParts(minimum)
  for (let index = 0; index < Math.max(actual.length, floor.length); index += 1) {
    const difference = (actual[index] ?? 0) - (floor[index] ?? 0)
    if (difference !== 0) return difference > 0
  }
  return true
}

export const registerClientCapabilities = (app: FastifyInstance): void => {
  app.decorateRequest('clientCapabilities', null)
  app.addHook('onRequest', async (request) => {
    request.clientCapabilities = parseClientCapabilities(request.headers)
  })
}

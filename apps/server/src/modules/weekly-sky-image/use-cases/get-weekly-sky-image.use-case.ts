import { verifyAccessToken } from '../../../services/auth/jwt'
import {
  weeklySkyImageConfig,
  weeklySkyImageReaches,
} from '../../../services/weekly-sky-image/weekly-sky-image-config'
import { UserRepository } from '../../auth/repositories/user.repository'
import { WeeklySkyImageRepository } from '../repositories/weekly-sky-image.repository'

const WEEK_KEY_PATTERN = /^\d{4}-\d{2}-\d{2}$/
const MS_PER_DAY = 24 * 60 * 60 * 1000
const PAST_WINDOW_DAYS = 60
const FUTURE_WINDOW_DAYS = 4
const MONDAY = 1
const BEARER_PREFIX = 'Bearer '
export const MEMORY_CACHE_SIZE = 3

export type WeeklySkyImagePayload = { bytes: Buffer; contentType: string; etag: string }

export type GetWeeklySkyImageResult =
  | { kind: 'not-found' }
  | { kind: 'not-modified'; etag: string; isPrivate: boolean }
  | { kind: 'image'; payload: WeeklySkyImagePayload; isPrivate: boolean }

export type GetWeeklySkyImageInput = {
  weekKey: string
  authorization: string | undefined
  ifNoneMatch: string | undefined
  now?: Date
}

const NOT_FOUND: GetWeeklySkyImageResult = { kind: 'not-found' }

const memoryCache = new Map<string, WeeklySkyImagePayload>()

export const clearWeeklySkyImageMemoryCache = (): void => memoryCache.clear()

const rememberReady = (weekKey: string, payload: WeeklySkyImagePayload): void => {
  memoryCache.delete(weekKey)
  memoryCache.set(weekKey, payload)
  while (memoryCache.size > MEMORY_CACHE_SIZE) {
    const oldest = memoryCache.keys().next()
    if (oldest.done) return
    memoryCache.delete(oldest.value)
  }
}

const isServableWeekKey = (weekKey: string, now: Date): boolean => {
  if (!WEEK_KEY_PATTERN.test(weekKey)) return false
  const week = new Date(`${weekKey}T00:00:00.000Z`)
  if (Number.isNaN(week.getTime())) return false
  if (week.toISOString().slice(0, 10) !== weekKey) return false
  if (week.getUTCDay() !== MONDAY) return false
  const today = Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate())
  return (
    week.getTime() >= today - PAST_WINDOW_DAYS * MS_PER_DAY &&
    week.getTime() <= today + FUTURE_WINDOW_DAYS * MS_PER_DAY
  )
}

const matchesEtag = (ifNoneMatch: string | undefined, etag: string): boolean =>
  ifNoneMatch !== undefined &&
  ifNoneMatch
    .split(',')
    .map((candidate) => candidate.trim().replace(/^W\//, ''))
    .some((candidate) => candidate === '*' || candidate === etag)

export class GetWeeklySkyImageUseCase {
  private readonly weeklySkyImageRepository = new WeeklySkyImageRepository()
  private readonly userRepository = new UserRepository()

  execute = async (input: GetWeeklySkyImageInput): Promise<GetWeeklySkyImageResult> => {
    const { weekKey, authorization, ifNoneMatch, now = new Date() } = input
    if (!isServableWeekKey(weekKey, now)) return NOT_FOUND

    const mode = weeklySkyImageConfig.mode()
    if (mode === 'off') return NOT_FOUND
    const isPrivate = mode === 'admins'
    if (isPrivate && !(await this.isAdminRequest(authorization))) return NOT_FOUND

    const payload = await this.loadReadyPayload(weekKey)
    if (!payload) return NOT_FOUND
    if (matchesEtag(ifNoneMatch, payload.etag)) {
      return { kind: 'not-modified', etag: payload.etag, isPrivate }
    }
    return { kind: 'image', payload, isPrivate }
  }

  private isAdminRequest = async (authorization: string | undefined): Promise<boolean> => {
    if (!authorization || !authorization.startsWith(BEARER_PREFIX)) return false
    const token = authorization.slice(BEARER_PREFIX.length).trim()
    if (token.length === 0) return false
    try {
      const { userId, tokenVersion } = await verifyAccessToken(token)
      const user = await this.userRepository.getUnique({
        where: { id: userId },
        select: { email: true, tokenVersion: true },
      })
      if (!user || user.tokenVersion !== tokenVersion) return false
      return weeklySkyImageReaches('admins', user.email)
    } catch (_error) {
      return false
    }
  }

  private loadReadyPayload = async (weekKey: string): Promise<WeeklySkyImagePayload | null> => {
    const remembered = memoryCache.get(weekKey)
    if (remembered) {
      const status = await this.weeklySkyImageRepository.getStatus(weekKey)
      if (status?.status === 'ready' && remembered.etag === `"${weekKey}-${status.sha8}"`) {
        return remembered
      }
      memoryCache.delete(weekKey)
    }
    const row = await this.weeklySkyImageRepository.getImage(weekKey)
    if (!row || row.status !== 'ready' || !row.image || !row.sha8) return null
    const payload: WeeklySkyImagePayload = {
      bytes: Buffer.from(row.image),
      contentType: row.contentType,
      etag: `"${weekKey}-${row.sha8}"`,
    }
    rememberReady(weekKey, payload)
    return payload
  }
}

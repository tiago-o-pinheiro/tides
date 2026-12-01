import { useMemo } from 'react'
import { getMoonSign } from '@tides/astro'
import { useTranslate } from '../../language'
import { isSignName, type SignName, SIGN_KEY } from '../tides.layout'

const NO_SIGN = Symbol('no-sign')
type CachedSign = SignName | typeof NO_SIGN

const moonSignCache = new Map<string, CachedSign>()
const MOON_SIGN_CACHE_LIMIT = 512

const instantKey = (date: Date): string => String(date.getTime())

const resolveMoonSign = (capturedAt: string): SignName | undefined => {
  const captured = new Date(capturedAt)
  if (Number.isNaN(captured.getTime())) return undefined

  const key = instantKey(captured)
  const cached = moonSignCache.get(key)
  if (cached !== undefined) return cached === NO_SIGN ? undefined : cached

  const sign = getMoonSign(captured)
  const resolved: CachedSign = sign && isSignName(sign) ? sign : NO_SIGN
  if (moonSignCache.size >= MOON_SIGN_CACHE_LIMIT) moonSignCache.clear()
  moonSignCache.set(key, resolved)

  return resolved === NO_SIGN ? undefined : resolved
}

export const clearMoonSignCache = (): void => {
  moonSignCache.clear()
}

export const useMoonInSign = (
  capturedAt: string,
  enabled: boolean,
): string | undefined => {
  const t = useTranslate()

  return useMemo(() => {
    if (!enabled) return undefined
    const sign = resolveMoonSign(capturedAt)
    if (!sign) return undefined
    return t('journey.sky.moon-in', { sign: t(SIGN_KEY[sign]) })
  }, [capturedAt, enabled, t])
}

import { createHash } from 'node:crypto'

export const IOS_ASTRO_QA_EMAIL = 'johndoe+astro-ios-qa@tidesjournal.app'

const LOCAL_HOSTS = new Set(['localhost', '127.0.0.1', 'postgres'])

export type IosAstroQaPlan = {
  email: typeof IOS_ASTRO_QA_EMAIL
  databaseHost: string
  databaseName: string
  planId: string
}

export const buildIosAstroQaPlan = (databaseUrl: string): IosAstroQaPlan => {
  let url: URL
  try {
    url = new URL(databaseUrl)
  } catch {
    throw new Error('DATABASE_URL must be a valid PostgreSQL URL')
  }
  if (!['postgres:', 'postgresql:'].includes(url.protocol) || !LOCAL_HOSTS.has(url.hostname)) {
    throw new Error('iOS astrology QA fixture requires a local PostgreSQL host')
  }
  const databaseName = decodeURIComponent(url.pathname.slice(1))
  if (!databaseName) throw new Error('DATABASE_URL must identify a database')
  const planId = createHash('sha256')
    .update(JSON.stringify({
      version: 'ios-astro-qa-v1',
      host: url.hostname,
      port: url.port || '5432',
      databaseName,
      email: IOS_ASTRO_QA_EMAIL,
    }))
    .digest('hex')
    .slice(0, 16)
  return { email: IOS_ASTRO_QA_EMAIL, databaseHost: url.hostname, databaseName, planId }
}

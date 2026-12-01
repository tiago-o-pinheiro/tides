import { describe, it, expect, afterEach } from 'vitest'
import { getPoolConfig } from './prisma'

const originalDatabaseUrl = process.env.DATABASE_URL

afterEach(() => {
  if (originalDatabaseUrl === undefined) {
    delete process.env.DATABASE_URL
  } else {
    process.env.DATABASE_URL = originalDatabaseUrl
  }
})

describe('[getPoolConfig]', () => {
  it('Given a DATABASE_URL with explicit pool params, should parse them', () => {
    process.env.DATABASE_URL =
      'postgresql://tides:tides@localhost:5479/tides?schema=public&connection_limit=15&pool_timeout=20&connect_timeout=10'
    expect(getPoolConfig()).toEqual({ connectionLimit: '15', poolTimeout: '20' })
  })

  it('Given a DATABASE_URL without pool params, should fall back to prisma-default', () => {
    process.env.DATABASE_URL = 'postgresql://tides:tides@localhost:5479/tides?schema=public'
    expect(getPoolConfig()).toEqual({
      connectionLimit: 'prisma-default',
      poolTimeout: 'prisma-default',
    })
  })

  it('Given no DATABASE_URL, should fall back to prisma-default', () => {
    delete process.env.DATABASE_URL
    expect(getPoolConfig()).toEqual({
      connectionLimit: 'prisma-default',
      poolTimeout: 'prisma-default',
    })
  })

  it('Given an unparseable DATABASE_URL, should fall back to prisma-default', () => {
    process.env.DATABASE_URL = 'not-a-url'
    expect(getPoolConfig()).toEqual({
      connectionLimit: 'prisma-default',
      poolTimeout: 'prisma-default',
    })
  })
})

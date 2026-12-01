import { PrismaClient } from '@prisma/client'

const globalForPrisma = globalThis as unknown as {
  prisma: PrismaClient | undefined
}

export const prisma = globalForPrisma.prisma ?? new PrismaClient()

if (process.env.NODE_ENV !== 'production') {
  globalForPrisma.prisma = prisma
}

export type PoolConfig = { connectionLimit: string; poolTimeout: string }

const PRISMA_DEFAULT = 'prisma-default'

export const getPoolConfig = (): PoolConfig => {
  const databaseUrl = process.env.DATABASE_URL
  if (!databaseUrl) {
    return { connectionLimit: PRISMA_DEFAULT, poolTimeout: PRISMA_DEFAULT }
  }
  try {
    const params = new URL(databaseUrl).searchParams
    return {
      connectionLimit: params.get('connection_limit') ?? PRISMA_DEFAULT,
      poolTimeout: params.get('pool_timeout') ?? PRISMA_DEFAULT,
    }
  } catch {
    return { connectionLimit: PRISMA_DEFAULT, poolTimeout: PRISMA_DEFAULT }
  }
}

import { Prisma } from '@prisma/client'

export const isPrismaKnownError = (
  error: unknown,
  code: string,
): error is Prisma.PrismaClientKnownRequestError =>
  error instanceof Prisma.PrismaClientKnownRequestError && error.code === code

export const isUniqueConstraintError = (
  error: unknown,
): error is Prisma.PrismaClientKnownRequestError => isPrismaKnownError(error, 'P2002')

export const isPoolTimeoutError = (
  error: unknown,
): error is Prisma.PrismaClientKnownRequestError => isPrismaKnownError(error, 'P2024')

export const isRecordNotFoundError = (
  error: unknown,
): error is Prisma.PrismaClientKnownRequestError => isPrismaKnownError(error, 'P2025')

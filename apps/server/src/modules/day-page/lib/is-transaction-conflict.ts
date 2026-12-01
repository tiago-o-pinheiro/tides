const CONFLICT_SQLSTATES: ReadonlySet<string> = new Set(['40P01', '40001', '23505'])
const PRISMA_CONFLICT_CODES: ReadonlySet<string> = new Set(['P2034', 'P2002'])

const stringField = (source: unknown, field: string): string | undefined => {
  if (typeof source !== 'object' || source === null) return undefined
  const value = (source as Record<string, unknown>)[field]
  return typeof value === 'string' ? value : undefined
}

const objectField = (source: unknown, field: string): unknown =>
  typeof source === 'object' && source !== null ? (source as Record<string, unknown>)[field] : undefined

export const isTransactionConflict = (err: unknown): boolean => {
  const codes = [
    stringField(err, 'code'),
    stringField(objectField(err, 'meta'), 'code'),
    stringField(objectField(err, 'cause'), 'code'),
  ]
  if (codes.some((code) => code !== undefined && (CONFLICT_SQLSTATES.has(code) || PRISMA_CONFLICT_CODES.has(code)))) return true
  return /deadlock detected|could not serialize access/iu.test(stringField(err, 'message') ?? '')
}

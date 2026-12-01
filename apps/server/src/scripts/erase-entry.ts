import { prisma } from '../services/db/prisma'
import {
  EraseEntryArgsError,
  EraseEntryRefusedError,
  eraseEntryInStore,
  formatEraseReport,
  parseEraseEntryArgs,
} from './erase-entry-logic'
import { withEraseStore } from './erase-entry-store'

const dbLabel = (): string => {
  const raw = process.env.DATABASE_URL
  if (!raw) return '(DATABASE_URL not set)'
  try {
    const url = new URL(raw)
    return `${url.host}/${url.pathname.replace(/^\//, '') || '(none)'}`
  } catch {
    return '(unparseable DATABASE_URL)'
  }
}

const main = async (): Promise<void> => {
  const options = parseEraseEntryArgs(process.argv.slice(2))
  console.log(`Target DB:  ${dbLabel()}`)
  console.log(`Entry:      ${options.entryId}`)
  console.log(`User:       ${options.userId}`)
  const outcome = await withEraseStore((store) => eraseEntryInStore(store, options))
  for (const line of formatEraseReport(outcome)) console.log(line)
}

main()
  .catch((error) => {
    if (error instanceof EraseEntryArgsError || error instanceof EraseEntryRefusedError) {
      console.error(error.message)
      process.exitCode = 2
      return
    }
    console.error(error)
    process.exitCode = 1
  })
  .finally(async () => {
    await prisma.$disconnect()
  })

import { join } from 'node:path'
import { loadEssayCatalog, type EssayCatalog } from './load-essay-catalog'

export const ESSAY_CONTENT_DIR = join(__dirname, '../../../../content/essays')

let cached: EssayCatalog | undefined

export const getEssayCatalog = (): EssayCatalog => {
  if (cached) return cached
  cached = loadEssayCatalog(ESSAY_CONTENT_DIR)
  if (cached.problems.length > 0) {
    process.stderr.write(
      `${JSON.stringify({ msg: 'essay content refused', problems: cached.problems })}\n`,
    )
  }
  return cached
}

export const resetEssayCatalogForTests = (): void => {
  cached = undefined
}

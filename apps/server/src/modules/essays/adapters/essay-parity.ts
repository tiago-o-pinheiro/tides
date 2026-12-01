import { readdirSync } from 'node:fs'
import { ESSAY_LOCALES } from '@tides/models'
import { loadEssayCatalog } from './load-essay-catalog'

export const findEssayParityProblems = (contentDir: string): string[] => {
  const catalog = loadEssayCatalog(contentDir)
  const essayIds = readdirSync(contentDir, { withFileTypes: true })
    .filter((entry) => entry.isDirectory())
    .map((entry) => entry.name)
  const problems: string[] = []

  for (const id of essayIds) {
    const present = ESSAY_LOCALES.filter((locale) =>
      catalog.byLocale[locale].some((essay) => essay.id === id),
    )
    for (const locale of ESSAY_LOCALES.filter((entry) => !present.includes(entry))) {
      problems.push(`${id}: not served in ${locale}`)
    }
    const tagSets = present.map((locale) =>
      JSON.stringify([...(catalog.byLocale[locale].find((essay) => essay.id === id)?.tags ?? [])].sort()),
    )
    if (new Set(tagSets).size > 1) problems.push(`${id}: tags differ between locales`)
  }
  return problems
}

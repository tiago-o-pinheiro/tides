import { existsSync, readdirSync, readFileSync } from 'node:fs'
import { join } from 'node:path'
import { ESSAY_ID_MAX_LENGTH, ESSAY_ID_PATTERN, ESSAY_LOCALES, type EssayLocale } from '@tides/models'
import type { Essay } from '../schemas/essays.schema'
import { parseEssayFile } from './parse-essay-file'

export type EssayCatalog = {
  byLocale: Record<EssayLocale, Essay[]>
  knownIds: ReadonlySet<string>
  problems: string[]
}

const ID_PATTERN = new RegExp(ESSAY_ID_PATTERN)

export const loadEssayCatalog = (contentDir: string): EssayCatalog => {
  const byLocale: Record<EssayLocale, Essay[]> = { en: [], es: [], 'pt-br': [] }
  const knownIds = new Set<string>()
  const problems: string[] = []

  if (!existsSync(contentDir)) return { byLocale, knownIds, problems }

  const directories = readdirSync(contentDir, { withFileTypes: true })
    .filter((entry) => entry.isDirectory())
    .map((entry) => entry.name)
    .sort()

  for (const id of directories) {
    if (!ID_PATTERN.test(id) || id.length > ESSAY_ID_MAX_LENGTH) {
      problems.push(`${id}: malformed essay id`)
      continue
    }

    const expectedFiles = ESSAY_LOCALES.map((locale) => `${locale}.md`)
    for (const file of readdirSync(join(contentDir, id))) {
      if (!expectedFiles.includes(file)) problems.push(`${id}: unexpected file "${file}"`)
    }

    for (const locale of ESSAY_LOCALES) {
      const filePath = join(contentDir, id, `${locale}.md`)
      if (!existsSync(filePath)) continue
      const parsed = parseEssayFile(readFileSync(filePath, 'utf-8'))
      if (!parsed.ok) {
        problems.push(`${id}/${locale}: ${parsed.reason}`)
        continue
      }
      knownIds.add(id)
      byLocale[locale].push({ id, tags: parsed.tags, title: parsed.title, body: parsed.body })
    }
  }

  return { byLocale, knownIds, problems }
}

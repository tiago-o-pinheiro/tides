import { existsSync, readFileSync, readdirSync } from 'node:fs'
import { dirname, join, relative, resolve } from 'node:path'
import { describe, expect, it } from 'vitest'

const SERVER_SRC = resolve(__dirname, '../..')

const REPOSITORY_MARKER = 'QuestionSetResponseRepository'
const DELEGATE_MARKER = '.questionSetResponse'
const MODEL_NAME_MARKER = 'questionSetResponse'
const RAW_SQL_MARKER = '"QuestionSetResponse"'

// EntityRepository reaches Prisma by computed access — `client[this.modelName]` —
// so a subclass typed to the questionnaire model reads the table while naming
// neither the repository nor the delegate. The model name itself is the third
// marker. Its one mention that reads nothing is the ModelName union the base
// repository is generic over, excised by shape rather than by filename so that
// the declaring file stays fully guarded for every other mention it makes.
const MODEL_NAME_UNION = /export type ModelName\s*=\s*(?:\|?\s*'[A-Za-z][A-Za-z0-9]*'\s*)+/g
const BASE_REPOSITORY_DECLARATION = 'export class EntityRepository'

// The only files licensed to reach the questionnaire table. Server storage of
// these answers is licensed *only* because they stay in the EU and never enter
// an AI prompt (phase-7-instrument-assessment.md Q2), so a new name appearing
// here is not a lint failure to silence — it is a file that must be read before
// it is added.
const LICENSED_REACH = [
  'modules/admin/repositories/admin-engagement.repository.ts',
  'modules/questions/repositories/question-set-response.repository.ts',
  'modules/questions/use-cases/get-questions-state.use-case.ts',
  'modules/questions/use-cases/record-question-response.use-case.ts',
  'modules/user/use-cases/export-me.use-case.ts',
]

const walk = (dir: string): string[] =>
  readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
    const path = join(dir, entry.name)
    if (entry.isDirectory()) return walk(path)
    return entry.isFile() && path.endsWith('.ts') ? [path] : []
  })

const sourceFiles = walk(SERVER_SRC).filter((path) => !path.endsWith('.spec.ts'))

const namesTheModel = (path: string): boolean =>
  readFileSync(path, 'utf-8').replace(MODEL_NAME_UNION, '').includes(MODEL_NAME_MARKER)

const readsTheTable = (path: string): boolean => {
  const source = readFileSync(path, 'utf-8')
  return (
    source.includes(REPOSITORY_MARKER) ||
    source.includes(DELEGATE_MARKER) ||
    source.includes(RAW_SQL_MARKER) ||
    namesTheModel(path)
  )
}

const declaresTheBaseRepository = (path: string): boolean =>
  readFileSync(path, 'utf-8').includes(BASE_REPOSITORY_DECLARATION)

const mentionsTheModelName = (path: string): boolean =>
  readFileSync(path, 'utf-8').includes(MODEL_NAME_MARKER)

const importSpecifiersIn = (source: string): string[] =>
  [...source.matchAll(/(?:from|import)\s*\(?\s*'([^']+)'/g)].flatMap((match) =>
    match[1] ? [match[1]] : [],
  )

const resolveRelative = (fromFile: string, specifier: string): string | null => {
  if (!specifier.startsWith('.')) return null
  const base = resolve(dirname(fromFile), specifier)
  const candidates = [`${base}.ts`, join(base, 'index.ts')]
  return candidates.find((candidate) => existsSync(candidate)) ?? null
}

// Roots are derived by shape, never enumerated: a guard that lists filenames
// rots the day someone adds a file.
const promptRoots = sourceFiles.filter(
  (path) =>
    path.includes(`${join('services', 'ai')}/`) ||
    /(prompt|dispatch|digest|sweep|memory|moderation)/i.test(relative(SERVER_SRC, path)),
)

const closureFrom = (roots: readonly string[]): Set<string> => {
  const seen = new Set<string>()
  const queue = [...roots]
  while (queue.length > 0) {
    const current = queue.pop()
    if (current === undefined || seen.has(current)) continue
    seen.add(current)
    const source = readFileSync(current, 'utf-8')
    for (const specifier of importSpecifiersIn(source)) {
      const resolved = resolveRelative(current, specifier)
      if (resolved !== null && !seen.has(resolved)) queue.push(resolved)
    }
  }
  return seen
}

describe('[questions] the answers never enter an AI prompt (Q2)', () => {
  it('Given the whole server source, should confine every reference to the questionnaire table to the licensed files', () => {
    const reaching = sourceFiles
      .filter(readsTheTable)
      .map((path) => relative(SERVER_SRC, path))
      .sort()

    expect(reaching).toEqual([...LICENSED_REACH].sort())
  })

  it('Given the prompt and dispatch entry points, should find some roots to crawl', () => {
    expect(promptRoots.length).toBeGreaterThan(5)
  })

  it('Given everything reachable from the prompt and dispatch entry points, should reach no file in the questions module', () => {
    const reached = [...closureFrom(promptRoots)]
      .map((path) => relative(SERVER_SRC, path))
      .filter((path) => path.startsWith(join('modules', 'questions')))

    expect(reached).toEqual([])
  })

  it('Given everything reachable from the prompt and dispatch entry points, should reach no file that reads the questionnaire table', () => {
    const reached = [...closureFrom(promptRoots)]
      .filter(readsTheTable)
      .map((path) => relative(SERVER_SRC, path))

    expect(reached).toEqual([])
  })

  it('Given the model-name marker, should excuse only the file declaring the union the base repository is generic over', () => {
    const excusedByTheUnionExcision = sourceFiles
      .filter((path) => mentionsTheModelName(path) && !readsTheTable(path))
      .map((path) => relative(SERVER_SRC, path))
      .sort()

    const baseRepository = sourceFiles
      .filter(declaresTheBaseRepository)
      .map((path) => relative(SERVER_SRC, path))
      .sort()

    expect(baseRepository).toHaveLength(1)
    expect(excusedByTheUnionExcision).toEqual(baseRepository)
  })
})

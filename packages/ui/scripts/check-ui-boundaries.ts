import { readdirSync, readFileSync } from 'node:fs'
import { join, relative, resolve } from 'node:path'
import { findUiBoundaryViolations } from './ui-boundaries'

const repositoryRoot = resolve(import.meta.dir, '../../..')
const sourceRoots = [
  resolve(repositoryRoot, 'apps/mobile/src'),
  resolve(repositoryRoot, 'packages/ui/src'),
]

const sourceFiles = (directory: string): string[] =>
  readdirSync(directory, { withFileTypes: true }).flatMap((entry) => {
    const path = join(directory, entry.name)
    if (entry.isDirectory()) return sourceFiles(path)
    return /\.[cm]?[jt]sx?$/.test(entry.name) ? [path] : []
  })

const violations = sourceRoots.flatMap((root) =>
  sourceFiles(root).flatMap((file) =>
    findUiBoundaryViolations(file, readFileSync(file, 'utf8'), repositoryRoot)
      .map(({ line, message }) => `${relative(repositoryRoot, file)}:${line}: ${message}`),
  ),
)

if (violations.length > 0) {
  for (const violation of violations) console.error(violation)
  process.exitCode = 1
}

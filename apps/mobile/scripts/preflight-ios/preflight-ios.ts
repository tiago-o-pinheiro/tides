import { readFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { formatFindings, IOS_RELEASE_SCOPES, scanForPlaceholders } from './placeholder-scan'

const scriptDir = dirname(fileURLToPath(import.meta.url))
const REPO_ROOT = join(scriptDir, '..', '..', '..', '..')

const readJsonFile = (repoRelativePath: string): unknown =>
  JSON.parse(readFileSync(join(REPO_ROOT, repoRelativePath), 'utf8'))

const main = (): void => {
  const findings = scanForPlaceholders(
    IOS_RELEASE_SCOPES.map((scope) => ({ ...scope, document: readJsonFile(scope.file) })),
  )

  if (findings.length === 0) {
    process.stdout.write('preflight:ios — iOS release configuration is complete.\n')
    return
  }

  process.stderr.write(formatFindings(findings))
  process.exit(1)
}

main()
